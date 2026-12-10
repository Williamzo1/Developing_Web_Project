import React, { useState } from "react";
import { api, query } from "./api";
import { useApi, useMutation } from "./useApi";
import { ApiState, Button, Field, Check, Feedback, Confirm } from "./UI";
import { PortalHeading, Panel, PortalRow } from "./Portal";
import { date } from "./format";

export const dayNames = [
  "Chủ nhật",
  "Thứ hai",
  "Thứ ba",
  "Thứ tư",
  "Thứ năm",
  "Thứ sáu",
  "Thứ bảy",
];
const hhmm = (value) => (value || "").slice(0, 5);
export const ranges = (list = []) =>
  list.length
    ? list.map((h) => hhmm(h.openTime) + "–" + hhmm(h.closeTime)).join(", ")
    : "Không mở cửa";
const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 6e4)
    .toISOString()
    .slice(0, 10);
};

export default function WorkshopHours() {
  const schedule = useApi("/api/artisan/workshop/schedule");
  const hours = useApi("/api/artisan/workshop/hours");
  return (
    <>
      <PortalHeading
        title="Lịch đón khách"
        description="Giờ công khai theo múi giờ Việt Nam. Cờ nhận khách tham quan được đặt trong Hồ sơ xưởng."
      />
      <ApiState resource={schedule}>
        {schedule.data && <TodayStatus data={schedule.data} />}
      </ApiState>
      <Panel title="Lịch hằng tuần">
        <ApiState resource={hours}>
          {hours.data && (
            <WeeklyHours
              initial={hours.data}
              onSaved={() => {
                hours.reload();
                schedule.reload();
              }}
            />
          )}
        </ApiState>
      </Panel>
      <Exceptions onChanged={schedule.reload} />
    </>
  );
}

function TodayStatus({ data }) {
  return (
    <Panel title="Hôm nay">
      <p>
        <strong>
          {data.openNow
            ? "Đang mở cửa đón khách"
            : data.acceptsVisitors
              ? "Hiện đang đóng cửa"
              : "Xưởng đang tắt chế độ nhận khách"}
        </strong>
      </p>
      <p className="muted">
        {date(data.today)} · {ranges(data.effectiveHours)}
        {["CLOSED_EXCEPTION", "CUSTOM_HOURS"].includes(data.source) &&
          " · theo ngày ngoại lệ"}
      </p>
    </Panel>
  );
}

function WeeklyHours({ initial, onSaved }) {
  const mutation = useMutation();
  const [days, setDays] = useState(() =>
    dayNames.map((_, day) =>
      initial
        .filter((h) => h.dayOfWeek === day)
        .map((h) => ({ openTime: hhmm(h.openTime), closeTime: hhmm(h.closeTime) })),
    ),
  );
  const update = (day, next) =>
    setDays(days.map((list, i) => (i === day ? next : list)));
  return (
    <form
      className="stack"
      onSubmit={async (e) => {
        e.preventDefault();
        const r = await mutation.execute(
          () =>
            api("/api/artisan/workshop/hours", {
              method: "PUT",
              body: days.flatMap((list, dayOfWeek) =>
                list.map((h) => ({ dayOfWeek, ...h })),
              ),
            }),
          "Đã lưu lịch tuần.",
        );
        if (r.ok) onSaved();
      }}
    >
      {days.map((list, day) => (
        <fieldset key={day}>
          <legend>{dayNames[day]}</legend>
          <Check
            label="Có lịch đón khách"
            checked={list.length > 0}
            onChange={(e) =>
              update(
                day,
                e.target.checked ? [{ openTime: "08:00", closeTime: "17:00" }] : [],
              )
            }
          />
          <RangeRows list={list} onChange={(next) => update(day, next)} />
        </fieldset>
      ))}
      <Feedback mutation={mutation} />
      <Button type="submit" disabled={mutation.pending}>
        {mutation.pending ? "Đang lưu…" : "Lưu lịch tuần"}
      </Button>
    </form>
  );
}

function RangeRows({ list, onChange }) {
  const set = (i, key, value) =>
    onChange(list.map((r, n) => (n === i ? { ...r, [key]: value } : r)));
  return (
    <>
      {list.map((r, i) => (
        <div className="form-grid" key={i}>
          <Field
            label={"Mở cửa" + (list.length > 1 ? " (khung " + (i + 1) + ")" : "")}
            type="time"
            required
            value={r.openTime}
            onChange={(e) => set(i, "openTime", e.target.value)}
          />
          <Field
            label="Đóng cửa"
            type="time"
            required
            value={r.closeTime}
            onChange={(e) => set(i, "closeTime", e.target.value)}
          />
          {list.length > 1 && (
            <div className="actions">
              <Button
                tone="brown"
                onClick={() => onChange(list.filter((_, n) => n !== i))}
              >
                Bỏ khung giờ
              </Button>
            </div>
          )}
        </div>
      ))}
      {list.length > 0 && list.length < 4 && (
        <div className="actions">
          <Button
            tone="brown"
            onClick={() =>
              onChange([...list, { openTime: "13:30", closeTime: "17:00" }])
            }
          >
            Thêm khung giờ
          </Button>
        </div>
      )}
    </>
  );
}

function Exceptions({ onChanged }) {
  const from = today();
  const resource = useApi(
    query("/api/artisan/workshop/schedule/exceptions", { from }),
  );
  const mutation = useMutation();
  const remover = useMutation();
  const [mode, setMode] = useState("CLOSED");
  const [list, setList] = useState([{ openTime: "08:00", closeTime: "12:00" }]);
  const [remove, setRemove] = useState(null);
  const [formKey, setFormKey] = useState(0);
  return (
    <>
      <Panel title="Ngày ngoại lệ">
        <p className="muted">
          Đặt riêng cho một ngày: nghỉ đón khách (ví dụ ngày lễ, ra lò) hoặc mở
          theo giờ đặc biệt. Ngày ngoại lệ được ưu tiên hơn lịch tuần.
        </p>
        <ApiState resource={resource} empty={resource.data?.length === 0}>
          {resource.data?.map((x) => (
            <PortalRow
              key={x.date}
              title={date(x.date)}
              description={
                (x.mode === "CLOSED" ? "Nghỉ đón khách" : "Mở " + ranges(x.hours)) +
                (x.reason ? " · " + x.reason : "")
              }
              status={x.mode === "CLOSED" ? "Nghỉ" : "Giờ đặc biệt"}
            >
              <div className="actions">
                <Button tone="brown" onClick={() => setRemove(x)}>
                  Xóa
                </Button>
              </div>
            </PortalRow>
          ))}
        </ApiState>
      </Panel>
      <Panel title="Thêm hoặc thay ngày ngoại lệ">
        <form
          key={formKey}
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const r = await mutation.execute(
              () =>
                api(
                  "/api/artisan/workshop/schedule/exceptions/" + f.get("date"),
                  {
                    method: "PUT",
                    body: {
                      mode,
                      reason: f.get("reason").trim() || null,
                      hours: mode === "OPEN" ? list : [],
                    },
                  },
                ),
              "Đã lưu ngày ngoại lệ.",
            );
            if (r.ok) {
              setFormKey((n) => n + 1);
              resource.reload();
              onChanged();
            }
          }}
        >
          <div className="form-grid">
            <Field label="Ngày" name="date" type="date" min={from} required />
            <Field label="Lý do" name="reason" maxLength={200} />
          </div>
          <fieldset>
            <legend>Hình thức</legend>
            <label className="radio">
              <input
                type="radio"
                checked={mode === "CLOSED"}
                onChange={() => setMode("CLOSED")}
              />
              Nghỉ cả ngày
            </label>
            <label className="radio">
              <input
                type="radio"
                checked={mode === "OPEN"}
                onChange={() => setMode("OPEN")}
              />
              Mở theo giờ riêng
            </label>
            {mode === "OPEN" && <RangeRows list={list} onChange={setList} />}
          </fieldset>
          <Feedback mutation={mutation} />
          <Button type="submit" disabled={mutation.pending}>
            Lưu ngày ngoại lệ
          </Button>
        </form>
      </Panel>
      <Feedback mutation={remover} />
      <Confirm
        open={!!remove}
        title="Xóa ngày ngoại lệ?"
        onClose={() => setRemove(null)}
        pending={remover.pending}
        onConfirm={async () => {
          const r = await remover.execute(
            () =>
              api("/api/artisan/workshop/schedule/exceptions/" + remove.date, {
                method: "DELETE",
              }),
            "Đã xóa ngày ngoại lệ.",
          );
          setRemove(null);
          if (r.ok) {
            resource.reload();
            onChanged();
          }
        }}
      >
        Ngày {date(remove?.date)} sẽ quay về theo lịch tuần.
      </Confirm>
    </>
  );
}
