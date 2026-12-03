import { useTranslation } from "react-i18next";
import { formatCompact } from "../../../../utils/formatNumber";
import { cacheHitRate, formatPercent } from "../../../../utils/cacheUsage";
import type { TurnUsageSnapshot } from "../../turnUsage";
import styles from "./TurnUsageFooter.module.less";

/**
 * One quiet line under each finished assistant turn: how many tokens it
 * spent and how much of the prompt came from cache. Details live in the
 * title attribute so the line stays caption-sized.
 */
export default function TurnUsageFooter({
  snapshot,
}: {
  snapshot: TurnUsageSnapshot | null;
}) {
  const { t } = useTranslation();
  const usage = snapshot?.usage;
  if (!usage) return null;

  const prompt = usage.prompt_tokens ?? 0;
  const completion = usage.completion_tokens ?? 0;
  const total = usage.total_tokens || prompt + completion;
  if (total <= 0) return null;

  const estimated = usage.estimated ? "≈" : "";
  const rate = usage.cache_observed
    ? (usage.cache_hit_rate ??
      cacheHitRate(
        usage.cache_read_tokens || 0,
        usage.cache_eligible_input_tokens || 0,
      ))
    : null;
  const context = snapshot?.context_usage;
  const contextRatio =
    context && context.max_input_length > 0
      ? Math.min(Math.round((context.estimated_tokens / context.max_input_length) * 100), 100)
      : null;

  const detail = [
    `${t("chat.turnUsageFooter.input")} ${prompt.toLocaleString()}`,
    `${t("chat.turnUsageFooter.output")} ${completion.toLocaleString()}`,
    usage.cache_observed
      ? `${t("chat.turnUsageFooter.cacheRead")} ${(usage.cache_read_tokens || 0).toLocaleString()} / ${(usage.cache_eligible_input_tokens || 0).toLocaleString()}`
      : t("chat.turnUsageFooter.cacheNotReported"),
    context
      ? `${t("chat.turnUsageFooter.context")} ${context.estimated_tokens.toLocaleString()} / ${context.max_input_length.toLocaleString()}`
      : "",
    usage.model_name || "",
    usage.estimated ? t("chat.turnUsageFooter.estimatedHint") : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className={styles.footer} title={detail} data-turn-usage>
      <span className={styles.metric} data-turn-usage-total>
        {estimated}
        {formatCompact(total)} tok
      </span>
      {rate !== null ? (
        <>
          <span className={styles.dot} aria-hidden>
            ·
          </span>
          <span className={styles.metric} data-turn-usage-cache>
            {t("chat.turnUsageFooter.cache")} {formatPercent(rate)}
          </span>
        </>
      ) : null}
      {contextRatio !== null ? (
        <>
          <span className={styles.dot} aria-hidden>
            ·
          </span>
          <span className={styles.metric} data-turn-usage-context>
            {t("chat.turnUsageFooter.context")} {contextRatio}%
          </span>
        </>
      ) : null}
    </div>
  );
}
