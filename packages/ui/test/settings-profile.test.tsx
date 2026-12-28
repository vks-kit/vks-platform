// @vitest-environment jsdom
/** 0.9.3: the profile button opens SettingsPage: who I am is read only, other systems only with access, sign-out asks first. */
import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import * as React from "react"
import { AppShell, SettingsPage, defineSettings, openableSystems, settingShown, systemAccessText } from "../src"

afterEach(cleanup)
let phone = false
window.matchMedia = ((q: string) => ({ matches: phone && q.includes("max-width"), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia
if (!("ResizeObserver" in window)) (window as unknown as { ResizeObserver: unknown }).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }

const me = { name: "ສົມຊາຍ", code: "VKS00000", position: "ຄອນໂທ" }
const page = (o: object = {}) => defineSettings({ core: ["profile", "display"], me, ...o })

describe("settings of the signed-in person", () => {
  it("keeps only systems that can be opened", () => {
    const open = () => {}
    expect(openableSystems([{ id: "a", name: "A", url: "https://a.example" }, { id: "b", name: "B", url: "javascript:alert(1)" }, { id: "c", name: "C" }, { id: "d", name: "D", onOpen: open }]).map((s) => s.id)).toEqual(["a", "d"])
    expect(openableSystems(undefined)).toEqual([])
    expect(systemAccessText("view")).toBe("ສິດ: ເບິ່ງ")
    expect(systemAccessText()).toBeUndefined()
  })
  it("hides rows the app does not support, and the editable profile rows when me is given", () => {
    expect(settingShown({ hide: ["display.lang"] }, "display.lang")).toBe(false)
    expect(settingShown({}, "profile.phone")).toBe(true)
    expect(settingShown({ me }, "profile.phone")).toBe(false)
    expect(settingShown({ me }, "profile.name")).toBe(true)
  })
  for (const p of [false, true]) {
    const w = p ? "phone" : "desktop"
    it(w + ": shows a system only with access", () => {
      phone = p
      const onOpen = vi.fn()
      const { rerender } = render(<SettingsPage config={page({ systems: [{ id: "ro", name: "Guard Roster", access: "view", onOpen }] })} />)
      fireEvent.click(screen.getByRole("button", { name: /Guard Roster/ }))
      expect(onOpen).toHaveBeenCalledTimes(1)
      rerender(<SettingsPage config={page({ systems: [] })} />)
      expect(screen.queryByText("Guard Roster")).toBeNull()
      expect(screen.queryByText("ລະບົບ VKS")).toBeNull()
    })
    it(w + ": sign-out asks first", async () => {
      phone = p
      const onSignOut = vi.fn()
      render(<SettingsPage config={page({ onSignOut })} />)
      fireEvent.click(screen.getByRole("button", { name: /ອອກຈາກລະບົບ/ }))
      expect(onSignOut).not.toHaveBeenCalled()
      const dialog = await screen.findByRole("alertdialog").catch(() => screen.findByRole("dialog"))
      fireEvent.click([...dialog.querySelectorAll("button")].find((b) => b.textContent === "ອອກຈາກລະບົບ")!)
      await waitFor(() => expect(onSignOut).toHaveBeenCalledTimes(1))
    })
  }
  it("shows the person read only: no edit, photo or phone fields", () => {
    phone = false
    render(<SettingsPage config={page()} />)
    expect(screen.getByText("ມາຈາກ VKS HR · ແກ້ຢູ່ນີ້ບໍ່ໄດ້", { exact: false })).toBeTruthy()
    expect(screen.queryByText("ແກ້ໄຂ")).toBeNull()
    expect(screen.queryByText("ປ່ຽນຮູບ")).toBeNull()
  })
  it("without me the old editable profile stays", () => {
    phone = false
    render(<SettingsPage config={defineSettings({ core: ["profile"] })} />)
    expect(screen.getByText("ແກ້ໄຂ")).toBeTruthy()
    expect(screen.getByText("ປ່ຽນຮູບ")).toBeTruthy()
  })
  it("the profile button under the sidebar goes to the settings page id", () => {
    phone = false
    const go = vi.fn()
    render(<AppShell items={[{ id: "home", label: "H", icon: <i /> }]} active="home" onNavigate={go} profile={{ id: "me", name: me.name }}>x</AppShell>)
    fireEvent.click(screen.getAllByRole("button", { name: /ຕັ້ງຄ່າ/ })[0])
    expect(go).toHaveBeenCalledWith("me")
  })
})
