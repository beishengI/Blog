import type { Work } from '../../data/works';

/**
 * 数据板：没有截图的证据，就老实把可回查的数字摆上灯箱。
 * 「没图」不伪装成图——它是一张只有读数、可核对的检查所见卡。
 * full 用于 cinema（16:9 灯箱）；compact 用于 248px 接触印样与 180px 列表缩略图。
 */
export default function DataPlate({
  work,
  variant = 'full',
}: {
  work: Work;
  variant?: 'full' | 'compact';
}) {
  const lead = work.metrics[0];
  const secondary = work.metrics.slice(1, 3);

  return (
    <span className={`data-plate data-plate--${variant} data-plate--${work.layer}`}>
      <i className="data-plate__grid" aria-hidden="true" />
      <i className="data-plate__scan" aria-hidden="true" />
      <span className="data-plate__watermark" aria-hidden="true">{work.no}</span>
      <span className="data-plate__kicker">
        <i aria-hidden="true" />
        {variant === 'compact' ? 'DATA PLATE' : 'DATA PLATE / 没有截图，只有可回查的数字'}
      </span>
      {lead && (
        <span className="data-plate__lead">
          <b>{lead.value}</b>
          <span>{lead.label}</span>
        </span>
      )}
      {variant === 'full' && secondary.length > 0 && (
        <span className="data-plate__list">
          {secondary.map((metric, index) => (
            <span className="data-plate__item" key={metric.label}>
              <i aria-hidden="true">0{index + 2}</i>
              <b>{metric.value}</b>
              <small>{metric.label}</small>
            </span>
          ))}
        </span>
      )}
      {variant === 'full' && (
        <span className="data-plate__foot">
          <span>{work.role}</span>
          <span>{work.period}</span>
        </span>
      )}
    </span>
  );
}
