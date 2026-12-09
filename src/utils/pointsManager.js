const POINTS_PREFIX = 'rekids_user_points_';
const ACTIVE_USER_KEY = 'rekids_active_points_user';
const DEFAULT_INITIAL_POINTS = 120;
const POINTS_EVENT_NAME = 'rekids:points-updated';

function resolveUserKey(userIdentifier) {
  const activeId =
    userIdentifier || localStorage.getItem(ACTIVE_USER_KEY) || 'guest';
  return `${POINTS_PREFIX}${String(activeId).trim().toLowerCase()}`;
}

export function bindUserPointsContext(user) {
  if (!user) return getUserPoints();

  const identifier =
    user.id ?? user.userId ?? user.email ?? user.username ?? 'guest';
  const normalizedId = String(identifier).trim().toLowerCase();

  try {
    localStorage.setItem(ACTIVE_USER_KEY, normalizedId);
  } catch {
    // تجاهل
  }

  const storageKey = resolveUserKey(normalizedId);
  const existingRaw = localStorage.getItem(storageKey);

  // إذا كان الحساب جديداً تماماً (لا يوجد له سجل نقاط بعد)، نمنحه 120 نقطة أو رصيد السيرفر إن كان أكبر من 0
  if (existingRaw === null) {
    const serverPoints =
      user.points ?? user.creditPoints ?? user.balancePoints ?? user.walletPoints;
    const initial =
      typeof serverPoints === 'number' &&
      Number.isFinite(serverPoints) &&
      serverPoints > 0
        ? Math.round(serverPoints)
        : DEFAULT_INITIAL_POINTS;

    return setUserPoints(initial, normalizedId);
  }

  return getUserPoints(normalizedId);
}

export function getUserPoints(userIdentifier) {
  try {
    const storageKey = resolveUserKey(userIdentifier);
    const raw = localStorage.getItem(storageKey);
    if (raw === null) {
      localStorage.setItem(storageKey, String(DEFAULT_INITIAL_POINTS));
      return DEFAULT_INITIAL_POINTS;
    }
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0
      ? parsed
      : DEFAULT_INITIAL_POINTS;
  } catch {
    return DEFAULT_INITIAL_POINTS;
  }
}

export function setUserPoints(nextPoints, userIdentifier) {
  const safeValue = Math.max(0, Math.round(Number(nextPoints) || 0));
  try {
    const storageKey = resolveUserKey(userIdentifier);
    localStorage.setItem(storageKey, String(safeValue));
    window.dispatchEvent(
      new CustomEvent(POINTS_EVENT_NAME, { detail: { points: safeValue } })
    );
  } catch {
    // تجاهل
  }
  return safeValue;
}

export function deductUserPoints(amountToDeduct, userIdentifier) {
  const current = getUserPoints(userIdentifier);
  const deduct = Math.max(0, Math.round(Number(amountToDeduct) || 0));
  return setUserPoints(Math.max(0, current - deduct), userIdentifier);
}

export function addUserPoints(amountToAdd, userIdentifier) {
  const current = getUserPoints(userIdentifier);
  const add = Math.max(0, Math.round(Number(amountToAdd) || 0));
  return setUserPoints(current + add, userIdentifier);
}

export function subscribeToPointsChange(callback) {
  const handler = (event) => {
    const updated = event?.detail?.points ?? getUserPoints();
    callback(updated);
  };
  const storageHandler = (e) => {
    if (e.key && e.key.startsWith(POINTS_PREFIX)) {
      callback(getUserPoints());
    }
  };

  window.addEventListener(POINTS_EVENT_NAME, handler);
  window.addEventListener('storage', storageHandler);

  return () => {
    window.removeEventListener(POINTS_EVENT_NAME, handler);
    window.removeEventListener('storage', storageHandler);
  };
}