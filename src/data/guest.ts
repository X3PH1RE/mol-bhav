/** Holds a guest's session token while they sign in to an account they already have, so the khata can merge the two. */
export const GUEST_COOKIE = 'guest'

/** As long as the token itself lasts. */
export const GUEST_COOKIE_AGE = 60 * 60
