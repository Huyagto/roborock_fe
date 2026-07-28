const POST_LOGIN_REDIRECT_KEY = "customer:post-login-redirect";

function getSafeStoredRedirect(value) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "";
  if (value.startsWith("/login") || value.startsWith("/register")) return "";
  return value;
}

export function rememberPostLoginRedirect(value, storage) {
  const redirectPath = getSafeStoredRedirect(value);
  if (!redirectPath || !storage) return;
  storage.setItem(POST_LOGIN_REDIRECT_KEY, redirectPath);
}

export function consumePostLoginRedirect(storage) {
  if (!storage) return "";
  const redirectPath = getSafeStoredRedirect(storage.getItem(POST_LOGIN_REDIRECT_KEY));
  storage.removeItem(POST_LOGIN_REDIRECT_KEY);
  return redirectPath;
}
