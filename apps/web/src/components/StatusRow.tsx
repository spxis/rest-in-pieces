import { useSpeaker } from '../i18n/LocaleProvider.tsx';
import { isInBrowserApi } from '../lib/inBrowserApi.ts';
import { docsUrl } from '../lib/links.ts';
import { isLocalApi } from '../lib/request.ts';
import { APP_COMMIT, APP_VERSION } from '../lib/version.ts';

/** `2.2.0 · abc1234` when the build knows its commit, `2.2.0` otherwise. */
export function VersionBadge({ version, commit }: { version: string; commit: string }) {
  const { say } = useSpeaker();
  return (
    <span
      className="brand-version"
      data-testid="app-version"
      title={commit ? say('topbar.versionCommit', { version, commit }) : say('topbar.version', { version })}
    >
      {version}
      {commit ? <span className="brand-commit"> · {commit}</span> : null}
    </span>
  );
}

/** Which API answers, whether it can be reached, its version and its own reference. */
export function StatusRow({ apiBase, online }: { apiBase: string; online: boolean | null }) {
  const { say } = useSpeaker();
  const inBrowser = isInBrowserApi(apiBase);
  const local = isLocalApi(apiBase);
  return (
    <div className="api-status">
      <span
        className={online === false ? 'environment offline' : 'environment'}
        title={online === false ? say('topbar.offline') : undefined}
      >
        <i />{' '}
        {say(
          inBrowser ? 'topbar.inBrowser' : local === null ? 'topbar.invalid' : local ? 'topbar.local' : 'topbar.remote',
        )}
      </span>
      <VersionBadge version={APP_VERSION} commit={APP_COMMIT} />
      <a href={docsUrl(apiBase, inBrowser, import.meta.env.BASE_URL)} target="_blank" rel="noreferrer">
        {say('topbar.docs')}
      </a>
    </div>
  );
}
