import { configureStore } from "@reduxjs/toolkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, type RenderOptions as RtlRenderOptions } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";

import authReducer from "@/store/auth/slice";
import uiReducer from "@/store/settings/slice";

type AuthShape = ReturnType<typeof authReducer>;
type UIShape = ReturnType<typeof uiReducer>;

export interface TestStoreOverrides {
  auth?: Partial<AuthShape>;
  ui?: Partial<UIShape>;
}

export function createTestStore(overrides: TestStoreOverrides = {}) {
  return configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer,
    },
    preloadedState: {
      auth: {
        ...authReducer(undefined, { type: "@@INIT" }),
        ...overrides.auth,
      },
      ui: {
        ...uiReducer(undefined, { type: "@@INIT" }),
        ...overrides.ui,
      },
    },
  });
}

export type TestStore = ReturnType<typeof createTestStore>;

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        staleTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export interface RenderWithProvidersOptions extends Omit<RtlRenderOptions, "wrapper"> {
  store?: TestStore;
  queryClient?: QueryClient;
  route?: string | string[];
}

export function renderWithProviders(
  ui: ReactElement,
  options: RenderWithProvidersOptions = {}
) {
  const {
    store = createTestStore(),
    queryClient = createTestQueryClient(),
    route = "/",
    ...renderOptions
  } = options;

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={Array.isArray(route) ? route : [route]}>
            {children}
          </MemoryRouter>
        </QueryClientProvider>
      </Provider>
    );
  }

  return {
    store,
    queryClient,
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
  };
}
