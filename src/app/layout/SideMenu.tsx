import { useSessionStore } from '../../state/useSessionStore';
import screenData from '../../shared/strings.json';
import { QueueKey } from './queueEntries';

export type SideMenuQueue = {
  key:    QueueKey
  title:  string
  /** The count of rows in the list of the queue. No value = the list was not read yet: no count shows. */
  count?: number
};

type SideMenuProps = {
  queues:    SideMenuQueue[]
  activeKey: QueueKey
  onPick:    (index: number) => void
};

// The side menu: the brand, one button for each queue, and the account of the session.
// The classes `ssrc-tabs_items`, `ssrc-tabs_item` and `ssrc-tabs_item--active` have no style here. They are the hooks
// of the browser checks (the smoke runner reads `.ssrc-tabs_item button`), so they stay on the markup.
// The count is not a child of the button: the text of the button stays the title of the queue.
export default function SideMenu(props: SideMenuProps) {
  const email = useSessionStore((s) => s.session?.user?.email);

  return (
    <aside className="ss-side">
      <div className="ss-side_rail" aria-hidden="true" />
      <div className="ss-side_body">
        <div className="ss-brand">
          <div className="ss-brand_name">{screenData.AdminLayout.brandName}</div>
          <div className="ss-brand_sub">{screenData.AdminLayout.brandSub}</div>
        </div>

        <nav className="ss-nav" aria-label={screenData.AdminLayout.queues}>
          <ul className="ssrc-tabs_items ss-nav_list">
            {props.queues.map((queue, index) => {
              const isActive = queue.key === props.activeKey;
              const hasCount = queue.count !== undefined;
              const countId = `ss-count-${queue.key}`;
              return (
                <li
                  key={queue.key}
                  className={`ssrc-tabs_item ss-nav_item ${isActive ? 'ssrc-tabs_item--active' : ''} ${hasCount ? 'ss-nav_item--counted' : ''}`}
                >
                  <button
                    type="button"
                    className="ss-nav_button"
                    aria-current={isActive ? 'page' : undefined}
                    aria-describedby={hasCount ? countId : undefined}
                    onClick={() => props.onPick(index)}
                  >
                    {queue.title}
                  </button>
                  {hasCount && <span id={countId} className="ss-count">{queue.count}</span>}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* A session with no address: the foot does not show. */}
        {email && (
          <div className="ss-side_foot">
            <div className="ss-side_foot-label">{screenData.AdminLayout.signedInAs}</div>
            {/* `ss-session-email` is a stable class: a tool that takes a screenshot hides this element. */}
            <div className="ss-session-email">{email}</div>
          </div>
        )}
      </div>
    </aside>
  );
}
