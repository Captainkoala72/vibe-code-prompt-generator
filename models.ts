import { useCallback, useEffect, useState } from 'react';
import { fetchKeys, removeKey, saveKey, testKey } from '../lib/api';
import type { KeyStatus } from '../lib/api';
import { PlugIcon, TrashIcon, XIcon } from './Icons';

interface Props {
  open: boolean;
  onClose: () => void;
}

type RowMsg = { ok: boolean; text: string };

export default function ServicePanel({ open, onClose }: Props) {
  const [token, setToken] = useState(() => sessionStorage.getItem('vpg:adminToken') ?? '');
  const [statuses, setStatuses] = useState<KeyStatus[] | null>(null);
  const [adminLocked, setAdminLocked] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<Record<string, RowMsg>>({});

  const refresh = useCallback(async () => {
    setLoadError(null);
    try {
      const data = await fetchKeys(token);
      setStatuses(data.providers);
      setAdminLocked(data.adminLocked);
    } catch (err) {
      setStatuses(null);
      setLoadError(String((err as Error).message || err));
    }
  }, [token]);

  useEffect(() => {
    if (open) refresh();
  }, [open, refresh]);

  useEffect(() => {
    sessionStorage.setItem('vpg:adminToken', token);
  }, [token]);

  function setRowBusy(provider: string, value: boolean) {
    setBusy((b) => ({ ...b, [provider]: value }));
  }

  function setRowMsg(provider: string, msg: RowMsg | null) {
    setMessages((m) => {
      const next = { ...m };
      if (msg) next[provider] = msg;
      else delete next[provider];
      return next;
    });
  }

  async function handleSave(provider: string) {
    const key = (inputs[provider] ?? '').trim();
    if (!key) return;
    setRowBusy(provider, true);
    setRowMsg(provider, null);
    try {
      await saveKey(provider, key, token);
      setInputs((i) => ({ ...i, [provider]: '' }));
      setRowMsg(provider, { ok: true, text: 'Key saved on the server.' });
      await refresh();
    } catch (err) {
      setRowMsg(provider, { ok: false, text: String((err as Error).message || err) });
    } finally {
      setRowBusy(provider, false);
    }
  }

  async function handleRemove(provider: string) {
    setRowBusy(provider, true);
    setRowMsg(provider, null);
    try {
      await removeKey(provider, token);
      setRowMsg(provider, { ok: true, text: 'Runtime key removed.' });
      await refresh();
    } catch (err) {
      setRowMsg(provider, { ok: false, text: String((err as Error).message || err) });
    } finally {
      setRowBusy(provider, false);
    }
  }

  async function handleTest(provider: string) {
    setRowBusy(provider, true);
    setRowMsg(provider, null);
    try {
      const result = await testKey(provider, token);
      setRowMsg(
        provider,
        result.ok
          ? { ok: true, text: `Connected (HTTP ${result.status ?? 200}).` }
          : { ok: false, text: result.error || `Failed (HTTP ${result.status ?? '?'})` },
      );
    } catch (err) {
      setRowMsg(provider, { ok: false, text: String((err as Error).message || err) });
    } finally {
      setRowBusy(provider, false);
    }
  }

  if (!open) return null;

  return (
    <div className="panel-backdrop" onClick={onClose}>
      <aside
        className="service-panel"
        role="dialog"
        aria-label="Operator service panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-stripe" aria-hidden />
        <header className="panel-head">
          <div>
            <h2 className="panel-title">Service panel</h2>
            <p className="panel-sub">Operator access · keys live server-side only</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close settings">
            <XIcon size={16} />
          </button>
        </header>

        <div className="panel-body">
          <label className="field">
            <span className="field-label">Admin token</span>
            <input
              type="password"
              className="text-input mono"
              placeholder={adminLocked ? 'Required by this server' : 'Not required (ADMIN_TOKEN unset)'}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              onBlur={refresh}
              autoComplete="off"
            />
            <p className="field-hint">
              Sent as the <code>x-admin-token</code> header. Set <code>ADMIN_TOKEN</code> on the
              server to lock this panel down in production.
            </p>
          </label>

          {loadError && (
            <div className="panel-error mono" role="alert">
              {loadError}
              <button type="button" className="ghost-btn" onClick={refresh}>
                Retry
              </button>
            </div>
          )}

          {statuses?.map((s) => (
            <div className="key-row" key={s.provider}>
              <div className="row-between">
                <strong>{s.label}</strong>
                <span className={`status-pill${s.configured ? ' ok' : ''}`}>
                  {s.configured ? `${s.source === 'env' ? 'ENV' : 'RUNTIME'} ${s.hint ?? ''}` : 'NOT SET'}
                </span>
              </div>
              <p className="field-hint mono">env: {s.envVar}</p>
              <div className="key-controls">
                <input
                  type="password"
                  className="text-input mono"
                  placeholder="Paste new key"
                  value={inputs[s.provider] ?? ''}
                  onChange={(e) => setInputs((i) => ({ ...i, [s.provider]: e.target.value }))}
                  autoComplete="off"
                />
                <button
                  type="button"
                  className="ghost-btn"
                  disabled={busy[s.provider] || !(inputs[s.provider] ?? '').trim()}
                  onClick={() => handleSave(s.provider)}
                >
                  Save
                </button>
                <button
                  type="button"
                  className="ghost-btn"
                  disabled={busy[s.provider] || !s.configured}
                  onClick={() => handleTest(s.provider)}
                  title="Test connectivity"
                >
                  <PlugIcon size={13} /> Test
                </button>
                <button
                  type="button"
                  className="ghost-btn danger"
                  disabled={busy[s.provider] || s.source !== 'runtime'}
                  onClick={() => handleRemove(s.provider)}
                  title="Remove runtime key (env keys are managed on the host)"
                >
                  <TrashIcon size={13} />
                </button>
              </div>
              {messages[s.provider] && (
                <p className={`key-msg mono${messages[s.provider].ok ? ' ok' : ' bad'}`}>
                  {messages[s.provider].text}
                </p>
              )}
            </div>
          ))}

          <p className="panel-foot">
            The browser only ever sees configured / not configured. Full keys never leave the
            server; env keys can only be removed on the host itself.
          </p>
        </div>
      </aside>
    </div>
  );
}
