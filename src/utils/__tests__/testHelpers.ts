import { mount } from "@vue/test-utils";
import { ValidationPlugin } from "@fkui/vue";
import { vi } from "vitest";
import RtfKomplettering from "../../components/RtfKomplettering.vue";
import { TOKEN } from "./testToken";

export { TOKEN };

interface MockResponseOptions {
  ok?: boolean;
  status?: number;
  contentType?: string | null;
  body?: unknown;
  text?: string;
}

/** Minimal stand-in for the parts of `Response` the call helpers touch. */
export function mockResponse({
  ok = true,
  status = ok ? 200 : 500,
  contentType = "application/json",
  body = {},
  text = "",
}: MockResponseOptions = {}) {
  return {
    ok,
    status,
    headers: {
      get: (key: string) => (key.toLowerCase() === "content-type" ? contentType : null),
    },
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(text),
  };
}

export function stubFetch(...responses: ReturnType<typeof mockResponse>[]) {
  const fetchMock = vi.fn();
  for (const response of responses) {
    fetchMock.mockResolvedValueOnce(response);
  }
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

/** An empty komplettering, the state a freshly opened task is in. */
export const TOMT_UNDERLAG = { personnummer: null, avsikt: null };

/**
 * The one place the component's mount contract lives, so a new plugin or prop
 * is a one-line change rather than a hunt through both component specs.
 *
 * No pinia is created here: test-setup.ts activates one before every test, and
 * the component and the test body both resolve the store through it.
 *
 * `medValidationPlugin: false` reproduces the host that never installed
 * ValidationPlugin — the plugin has to be genuinely absent, so the directive is
 * stubbed instead to keep the template compiling.
 *
 * `authorization` is what the portal passes; null is a portal with no one
 * logged in.
 */
export function montera(
  handlaggningId: string | null = "h-123",
  {
    medValidationPlugin = true,
    authorization = TOKEN,
  }: { medValidationPlugin?: boolean; authorization?: string | null } = {},
) {
  return mount(RtfKomplettering, {
    props: { handlaggningId, authorization },
    global: {
      plugins: medValidationPlugin ? [ValidationPlugin] : [],
      directives: medValidationPlugin ? {} : { validation: {} },
    },
    attachTo: document.body,
  });
}

/** Buttons are found by their visible text, as a handläggare reads them. */
export function knapp(wrapper: ReturnType<typeof montera>, text: string) {
  return wrapper.findAll("button").find((button) => button.text().includes(text));
}

/**
 * A promise the test resolves by hand, for the cases that need a second call
 * issued while the first is still in flight — a task swap, above all.
 */
export function uppskjutetSvar<T>() {
  let losUt!: (value: T) => void;
  let avvisa!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolve, reject) => {
    losUt = resolve;
    avvisa = reject;
  });
  return { promise, losUt, avvisa };
}

/**
 * Waits until FValidationForm's submit has run to the end, handler included.
 * In FKUI 6.65 the form validates across macrotasks (setTimeout 0, twice for a
 * valid form) and marks the submit button `button__inflight` meanwhile, so an
 * assertion right after the click would run before the submit could act.
 */
export async function vantaPaSubmit(wrapper: ReturnType<typeof montera>): Promise<void> {
  await vi.waitFor(() => {
    const klarmarkera = knapp(wrapper, "Klarmarkera");
    if (klarmarkera?.classes().includes("button__inflight")) {
      throw new Error("Klarmarkera is still in flight");
    }
  });
}
