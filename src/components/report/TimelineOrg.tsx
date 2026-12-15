import type { TimelineItem } from '../../data/showcase';
import { asset } from '../../utils/asset';

/**
 * 时间线里的机构行：企业 logo + 机构名 + 领域标签。
 * 首页「经历附页」与 /about 时间线共用，避免两处各写一份。
 */
export default function TimelineOrg({ item }: { item: TimelineItem }) {
  if (!item.logo && !item.industry) {
    return <div className="timeline__org">{item.org}</div>;
  }
  return (
    <div className="timeline__org timeline__org--brand">
      {item.logo && (
        <img
          className="timeline__logo"
          src={asset(item.logo)}
          alt={item.logoAlt ?? `${item.org} logo`}
          width={20}
          height={20}
          loading="lazy"
          decoding="async"
        />
      )}
      <span className="timeline__org-name">{item.org}</span>
      {item.industry && <span className="timeline__industry">{item.industry}</span>}
    </div>
  );
}
