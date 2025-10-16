import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

function getCurrentPath() {
  if (typeof window === "undefined") {
    return "/";
  }
  const { pathname, search } = window.location;
  return `${pathname ?? "/"}${search ?? ""}` || "/";
}

const RouterContext = createContext({
  path: "/",
  navigate: () => {},
});

const ParamsContext = createContext({});

export function BrowserRouter({ children }) {
  const [path, setPath] = useState(() => getCurrentPath());

  useEffect(() => {
    if (typeof window === "undefined") {
      return () => {};
    }

    const handlePopState = () => {
      const nextPath = getCurrentPath();
      setPath(nextPath);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback(
    (to, { replace = false } = {}) => {
      if (typeof window === "undefined" || !to) {
        return;
      }

      const normalizedTarget = to.startsWith("/") ? to : `/${to}`;
      const normalizedDestination = normalizePath(normalizedTarget);
      const normalizedCurrent = normalizePath(path);

      if (normalizedDestination === normalizedCurrent) {
        return;
      }

      if (replace) {
        window.history.replaceState(null, "", normalizedTarget);
      } else {
        window.history.pushState(null, "", normalizedTarget);
      }

      setPath(getCurrentPath());
    },
    [path]
  );

  const value = useMemo(
    () => ({
      path,
      navigate,
    }),
    [path, navigate]
  );

  return (
    <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
  );
}

function normalizePath(pathname = "/") {
  if (!pathname) {
    return "/";
  }

  let normalized = pathname;
  const queryIndex = normalized.indexOf("?");
  if (queryIndex >= 0) {
    normalized = normalized.slice(0, queryIndex);
  }
  const hashIndex = normalized.indexOf("#");
  if (hashIndex >= 0) {
    normalized = normalized.slice(0, hashIndex);
  }
  if (!normalized.startsWith("/")) {
    normalized = `/${normalized}`;
  }
  if (normalized.length > 1 && normalized.endsWith("/")) {
    normalized = normalized.slice(0, -1);
  }
  return normalized;
}

function matchPath(pattern, pathname) {
  if (pattern === "*") {
    return { params: {}, isExact: true };
  }

  const patternSegments = normalizePath(pattern).split("/").filter(Boolean);
  const pathnameSegments = normalizePath(pathname).split("/").filter(Boolean);

  if (patternSegments.length !== pathnameSegments.length) {
    return null;
  }

  const params = {};

  for (let index = 0; index < patternSegments.length; index += 1) {
    const routeSegment = patternSegments[index];
    const pathSegment = pathnameSegments[index];

    if (routeSegment.startsWith(":")) {
      const key = routeSegment.slice(1);
      params[key] = decodeURIComponent(pathSegment);
      continue;
    }

    if (routeSegment !== pathSegment) {
      return null;
    }
  }

  return { params, isExact: true };
}

export function Routes({ children }) {
  const { path } = useContext(RouterContext);
  const childArray = Children.toArray(children);

  for (const child of childArray) {
    if (!isValidElement(child)) {
      continue;
    }

    const { path: childPath = "*", element = null } = child.props ?? {};
    const match = matchPath(childPath, path);
    if (!match) {
      continue;
    }

    return (
      <ParamsContext.Provider value={match.params}>
        {isValidElement(element)
          ? cloneElement(element, { params: match.params })
          : element}
      </ParamsContext.Provider>
    );
  }

  return null;
}

export function Route() {
  return null;
}

export function Navigate({ to, replace = false }) {
  const { navigate, path } = useContext(RouterContext);

  useEffect(() => {
    if (!to) {
      return;
    }

    const normalizedTarget = normalizePath(to);
    const normalizedCurrent = normalizePath(path);

    if (normalizedTarget !== normalizedCurrent) {
      navigate(to, { replace });
    }
  }, [to, replace, navigate, path]);

  return null;
}

export function useNavigate() {
  const { navigate } = useContext(RouterContext);
  return useCallback((to, options) => navigate(to, options), [navigate]);
}

export function useParams() {
  return useContext(ParamsContext);
}

export function NavLink({ to, className, children, onClick, ...rest }) {
  const { path, navigate } = useContext(RouterContext);
  const normalizedCurrent = normalizePath(path);
  const normalizedTarget = normalizePath(to);
  const isActive =
    normalizedCurrent === normalizedTarget ||
    normalizedCurrent.startsWith(`${normalizedTarget}/`);

  const computedClassName =
    typeof className === "function"
      ? className({ isActive })
      : className;

  const handleClick = (event) => {
    if (
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.button !== 0
    ) {
      return;
    }

    if (typeof onClick === "function") {
      onClick(event);
    }

    if (event.defaultPrevented) {
      return;
    }

    event.preventDefault();

    if (normalizedCurrent !== normalizedTarget) {
      navigate(to);
    }
  };

  return (
    <a
      href={to}
      className={computedClassName}
      aria-current={isActive ? "page" : undefined}
      onClick={handleClick}
      {...rest}
    >
      {children}
    </a>
  );
}
