import * as React from "react"

export type Theme = "light" | "dark"
type Ctx = { theme: Theme; setTheme: (t: Theme) => void }
const ThemeContext = React.createContext<Ctx>({ theme: "light", setTheme: () => {} })
const KEY = "vks-theme"

/** Light (theme A) is the default. Dark (theme E) is opt-in, e.g. for night shifts. */
export function ThemeProvider({ children, defaultTheme = "light" }: { children: React.ReactNode; defaultTheme?: Theme }) {
  const [theme, setThemeState] = React.useState<Theme>(() => {
    try { const s = localStorage.getItem(KEY); if (s === "light" || s === "dark") return s } catch {}
    return defaultTheme
  })
  // 0.9.3: layout effect (before paint), so React never shows a light frame first; themeScript() in index.html covers the
  // moment before React loads
  React.useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark")
  }, [theme])
  const setTheme = React.useCallback((t: Theme) => {
    try { localStorage.setItem(KEY, t) } catch {}
    setThemeState(t)
  }, [])
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}
export const useTheme = () => React.useContext(ThemeContext)

/**
 * 0.9.3: the saved theme applied before the page draws, so a dark-mode user (night shift) never sees a white flash on
 * open or reload. Paste the returned code in a <script> at the top of index.html <head>; pass the same defaultTheme as
 * ThemeProvider. Same storage key as ThemeProvider ("vks-theme").
 */
export function themeScript(defaultTheme: Theme = "light") {
  return `(function(){try{var t=localStorage.getItem("${KEY}");if(t!=="light"&&t!=="dark")t="${defaultTheme === "dark" ? "dark" : "light"}";if(t==="dark")document.documentElement.classList.add("dark")}catch(e){}})()`
}
