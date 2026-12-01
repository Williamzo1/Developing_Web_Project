import React, { useState } from "react";
import { api } from "./api";
import { useApi, useMutation } from "./useApi";
import { ApiState, Button, Field, Check, Feedback } from "./UI";
import { PortalHeading, Panel } from "./Portal";
export default function WorkshopHours() {
  const resource = useApi("/api/artisan/workshop");
  return (
    <>
      <PortalHeading
        title="Lịch đón khách"
        description="Giờ công khai theo múi giờ Việt Nam. Cờ đón khách được đặt trong Hồ sơ xưởng."
      />
      <ApiState resource={resource}>
        {resource.data && <Hours initial={resource.data.hours || []} />}
      </ApiState>
      <Closure />
    </>
  );
}
function Hours({ initial }) {
  const mutation = useMutation();
  const [rows, setRows] = useState(
    Array.from({ length: 7 }, (_, day) => {
      const h = initial.find((x) => x.dayOfWeek === day);
      return {
        dayOfWeek: day,
        enabled: !!h,
        openTime: h?.openTime?.slice(0, 5) || "08:00",
        closeTime: h?.closeTime?.slice(0, 5) || "17:00",
      };
    }),
  );
  const change = (i, key, value) =>
    setRows(rows.map((r, n) => (i === n ? { ...r, [key]: value } : r)));
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await mutation.execute(
          () =>
            api("/api/artisan/workshop/hours", {
              method: "PUT",
              body: rows
                .filter((r) => r.enabled)
                .map(({ dayOfWeek, openTime, closeTime }) => ({
                  dayOfWeek,
                  openTime,
                  closeTime,
                })),
            }),
          "Đã lưu lịch đón khách.",
        );
      }}
      className="stack"
    >
      {rows.map((row, i) => (
        <fieldset key={i}>
          <legend>
            {
              [
                "Chủ nhật",
                "Thứ hai",
                "Thứ ba",
                "Thứ tư",
                "Thứ năm",
                "Thứ sáu",
                "Thứ bảy",
              ][i]
            }
          </legend>
          <Check
            label="Có lịch đón khách"
            checked={row.enabled}
            onChange={(e) => change(i, "enabled", e.target.checked)}
          />
          {row.enabled && (
            <div className="form-grid">
              <Field
                label="Mở cửa"
                type="time"
                required
                value={row.openTime}
                onChange={(e) => change(i, "openTime", e.target.value)}
              />
              <Field
                label="Đóng cửa"
                type="time"
                required
                min={row.openTime}
                value={row.closeTime}
                onChange={(e) => change(i, "closeTime", e.target.value)}
              />
            </div>
          )}
        </fieldset>
      ))}
      <Feedback mutation={mutation} />
      <Button type="submit" disabled={mutation.pending}>
        Lưu lịch tuần
      </Button>
    </form>
  );
}
function Closure() {
  const mutation = useMutation();
  return (
    <Panel title="Thêm ngày nghỉ">
      <p>Thông báo một ngày xưởng nghỉ đón khách ngoài lịch tuần.</p>
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const f = new FormData(form);
          const r = await mutation.execute(
            () =>
              api("/api/artisan/workshop/closures", {
                method: "POST",
                body: { closedOn: f.get("closedOn"), reason: f.get("reason") },
              }),
            "Đã lưu ngày nghỉ.",
          );
          if (r.ok) form.reset();
        }}
      >
        <div className="form-grid">
          <Field label="Ngày nghỉ" name="closedOn" type="date" required />
          <Field label="Lý do" name="reason" maxLength={200} />
        </div>
        <Feedback mutation={mutation} />
        <Button type="submit" disabled={mutation.pending}>
          Thêm ngày nghỉ
        </Button>
      </form>
    </Panel>
  );
}
