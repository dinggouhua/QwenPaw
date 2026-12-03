import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import TurnUsageFooter from ".";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key.split(".").pop() as string,
  }),
}));

describe("TurnUsageFooter", () => {
  it("renders total tokens, cache hit rate and context ratio", () => {
    render(
      <TurnUsageFooter
        snapshot={{
          usage: {
            prompt_tokens: 1888952,
            completion_tokens: 7215,
            total_tokens: 1896167,
            cache_read_tokens: 628947,
            cache_eligible_input_tokens: 1066791,
            cache_observed: true,
            cache_hit_rate: 58.9569,
            model_name: "gpt-6.2-sol",
          },
          context_usage: {
            estimated_tokens: 267905,
            max_input_length: 131072,
            context_usage_ratio: 2.04,
          },
        }}
      />,
    );
    expect(screen.getByText(/1\.9M tok/)).toBeInTheDocument();
    expect(screen.getByText(/cache\s+59%/)).toBeInTheDocument();
    expect(screen.getByText(/context\s+100%/)).toBeInTheDocument();
  });

  it("hides the cache metric when the provider does not report caching", () => {
    render(
      <TurnUsageFooter
        snapshot={{
          usage: { prompt_tokens: 900, completion_tokens: 100, total_tokens: 1000, cache_observed: false, estimated: true },
          context_usage: null,
        }}
      />,
    );
    expect(screen.getByText(/≈1K tok/)).toBeInTheDocument();
    expect(screen.queryByText(/cache/)).toBeNull();
  });

  it("renders nothing without usage", () => {
    const { container } = render(<TurnUsageFooter snapshot={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});
