import { describe, expect, it } from "vitest";
import { appointmentTypes, parseAppointment } from "@/lib/appointments";

describe("appointmentTypes", () => {
  it("offers the fitting in the UAE only", () => {
    expect(appointmentTypes("uae", true)).toEqual(["whatsapp", "video", "fitting"]);
    expect(appointmentTypes("libya", true)).toEqual(["whatsapp", "video"]);
    expect(appointmentTypes("global", true)).toEqual(["whatsapp", "video"]);
  });
  it("hides the WhatsApp check until the number exists", () => {
    expect(appointmentTypes("uae", false)).toEqual(["video", "fitting"]);
    expect(appointmentTypes("global", false)).toEqual(["video"]);
  });
});

describe("parseAppointment", () => {
  const all = appointmentTypes("uae", true);
  const video = { type: "video", name: " Rida  Khalil ", email: "Rida@Example.com", phone: "", times: "Weekday evenings after 7", note: "" };

  it("accepts a video call without a phone and tidies the fields", () => {
    expect(parseAppointment(video, all)).toEqual({
      ok: true,
      value: { type: "video", name: "Rida Khalil", email: "rida@example.com", phone: "", times: "Weekday evenings after 7", city: "", note: "" },
    });
  });
  it("refuses a type that is not offered here", () => {
    expect(parseAppointment({ ...video, type: "fitting" }, appointmentTypes("global", true))).toEqual({ ok: false, field: "type" });
    expect(parseAppointment({ ...video, type: "coffee" }, all)).toEqual({ ok: false, field: "type" });
  });
  it("needs a phone for WhatsApp and the fitting", () => {
    expect(parseAppointment({ ...video, type: "whatsapp" }, all)).toEqual({ ok: false, field: "phone" });
    expect(parseAppointment({ ...video, type: "whatsapp", phone: "+971 50 123 4567" }, all).ok).toBe(true);
  });
  it("needs a city for the fitting", () => {
    expect(parseAppointment({ ...video, type: "fitting", phone: "0501234567" }, all)).toEqual({ ok: false, field: "city" });
    const ok = parseAppointment({ ...video, type: "fitting", phone: "0501234567", city: "Dubai Marina" }, all);
    expect(ok.ok && ok.value.city).toBe("Dubai Marina");
  });
  it("drops the city when it is not a fitting", () => {
    const r = parseAppointment({ ...video, city: "Dubai" }, all);
    expect(r.ok && r.value.city).toBe("");
  });
  it("rejects a bad email, a bad phone, missing times and an overlong note", () => {
    expect(parseAppointment({ ...video, email: "rida@" }, all)).toEqual({ ok: false, field: "email" });
    expect(parseAppointment({ ...video, phone: "call me" }, all)).toEqual({ ok: false, field: "phone" });
    expect(parseAppointment({ ...video, phone: "123" }, all)).toEqual({ ok: false, field: "phone" });
    expect(parseAppointment({ ...video, times: " " }, all)).toEqual({ ok: false, field: "times" });
    expect(parseAppointment({ ...video, note: "a".repeat(1501) }, all)).toEqual({ ok: false, field: "note" });
    expect(parseAppointment({ ...video, name: "R" }, all)).toEqual({ ok: false, field: "name" });
  });
});
