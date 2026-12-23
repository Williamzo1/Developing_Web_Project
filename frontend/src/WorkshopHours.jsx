import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  X,
  Save,
  CalendarOff,
  CalendarClock,
  Trash2,
  DoorOpen,
  DoorClosed,
  Info,
  Check as CheckIcon,
} from "lucide-react";
import { api, query } from "./api";
import { useApi, useMutation } from "./useApi";
import { ApiState, Button, Field, Feedback, Confirm } from "./UI";
import { PortalHeading } from "./Portal";
import { date } from "./format";
import f from "./QuoteEditor.module.css";
import b from "./BatchEditor.module.css";
import s from "./WorkshopHours.module.css";

export const dayNames = [
  "Chủ nhật",
  "Thứ hai",
  "Thứ ba",
  "Thứ tư",
  "Thứ năm",
  "Thứ sáu",
  "Thứ bảy",
];
// Hiển thị từ thứ hai đến chủ nhật; chỉ số vẫn là dayOfWeek của API (0 = chủ nhật).
const weekOrder = [1, 2, 3, 4, 5, 6, 0];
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
        eyebrow="Xưởng của bạn"
        title="Lịch đón khách"
        description="Giờ mở cửa cho khách tham quan, theo giờ Việt Nam. Lịch tuần lặp lại mỗi tuần; ngày ngoại lệ dùng cho ngày lễ, ngày ra lò hay giờ đặc biệt."
      />
      <ApiState resource={schedule}>
        {schedule.data && <TodayStatus data={schedule.data} />}
      </ApiState>
      <div className={s.layout}>
        <section className={f.step} aria-labelledby="weekly">
          <header className={s.head}>
            <h2 id="weekly">Lịch hằng tuần</h2>
            <p>Bật ngày có đón khách, mỗi ngày tối đa 4 khung giờ.</p>
          </header>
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
        </section>
        <Exceptions onChanged={schedule.reload} />
      </div>
    </>
  );
}

function TodayStatus({ data }) {
  const open = data.openNow;
  const off = !data.acceptsVisitors;
  const Icon = open ? DoorOpen : off ? CalendarOff : DoorClosed;
  return (
    <div
      className={
        s.today + " " + (open ? s.todayOpen : off ? s.todayOff : s.todayClosed)
      }
      role="status"
    >
      <span className={s.todayIcon} aria-hidden="true">
        <Icon size={26} />
      </span>
      <div>
        <p className={s.todayLabel}>Hôm nay · {date(data.today)}</p>
        <strong>
          {open
            ? "Đang mở cửa đón khách"
            : off
              ? "Xưởng đang tắt chế độ nhận khách"
              : "Hiện đang đóng cửa"}
        </strong>
        <p className={s.todayHours}>
          {ranges(data.effectiveHours)}
          {["CLOSED_EXCEPTION", "CUSTOM_HOURS"].includes(data.source) &&
            " · theo ngày ngoại lệ"}
        </p>
      </div>
      {off && (
        <Button tone="brown" to="/xuong/ho-so" className={s.todayAction}>
          Bật trong Hồ sơ xưởng
        </Button>
      )}
    </div>
  );
}

function WeeklyHours({ initial, onSaved }) {
  const mutation = useMutation();
  const [days, setDays] = useState(() =>
    dayNames.map((_, day) =>
      initial
        .filter((h) => h.dayOfWeek === day)
        .map((h) => ({
          openTime: hhmm(h.openTime),
          closeTime: hhmm(h.closeTime),
        })),
    ),
  );
  const update = (day, next) =>
    setDays(days.map((list, i) => (i === day ? next : list)));
  const openDays = days.filter((l) => l.length > 0).length;
  return (
    <form
      className={s.week}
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
      <ul className={s.days}>
        {weekOrder.map((day) => {
          const list = days[day];
          const on = list.length > 0;
          return (
            <li key={day} className={s.day + (on ? "" : " " + s.dayOff)}>
              <label className={b.toggle + " " + s.dayToggle}>
                <input
                  type="checkbox"
                  checked={on}
                  onChange={(e) =>
                    update(
                      day,
                      e.target.checked
                        ? [{ openTime: "08:00", closeTime: "17:00" }]
                        : [],
                    )
                  }
                />
                <span className={b.toggleTrack} aria-hidden="true" />
                <span className={b.toggleText}>
                  <strong>{dayNames[day]}</strong>
                  <small>{on ? "Đón khách" : "Nghỉ"}</small>
                </span>
              </label>
              <div className={s.ranges}>
                {on ? (
                  <RangeRows
                    list={list}
                    label={dayNames[day]}
                    onChange={(next) => update(day, next)}
                  />
                ) : (
                  <span className={s.closed}>Không đón khách</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <Feedback mutation={mutation} />
      <div className={s.foot}>
        <Button type="submit" disabled={mutation.pending}>
          <Save size={18} aria-hidden="true" />
          {mutation.pending ? "Đang lưu…" : "Lưu lịch tuần"}
        </Button>
        <span>{openDays}/7 ngày đón khách</span>
      </div>
    </form>
  );
}

function RangeRows({ list, onChange, label }) {
  const set = (i, key, value) =>
    onChange(list.map((r, n) => (n === i ? { ...r, [key]: value } : r)));
  return (
    <>
      {list.map((r, i) => (
        <div className={s.range} key={i}>
          <input
            type="time"
            required
            aria-label={label + ", giờ mở cửa khung " + (i + 1)}
            value={r.openTime}
            onChange={(e) => set(i, "openTime", e.target.value)}
          />
          <span aria-hidden="true">–</span>
          <input
            type="time"
            required
            aria-label={label + ", giờ đóng cửa khung " + (i + 1)}
            value={r.closeTime}
            onChange={(e) => set(i, "closeTime", e.target.value)}
          />
          {list.length > 1 && (
            <button
              type="button"
              className={s.iconBtn}
              aria-label={"Bỏ khung giờ " + (i + 1)}
              title="Bỏ khung giờ"
              onClick={() => onChange(list.filter((_, n) => n !== i))}
            >
              <X size={16} />
            </button>
          )}
        </div>
      ))}
      {list.length > 0 && list.length < 4 && (
        <button
          type="button"
          className={s.addRange}
          onClick={() =>
            onChange([...list, { openTime: "13:30", closeTime: "17:00" }])
          }
        >
          <Plus size={14} aria-hidden="true" />
          Thêm khung giờ
        </button>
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
    <aside className={s.side}>
      <section className={s.card} aria-labelledby="exceptions">
        <header className={s.head}>
          <h2 id="exceptions">Ngày ngoại lệ sắp tới</h2>
          <p>Được ưu tiên hơn lịch tuần.</p>
        </header>
        <ApiState resource={resource}>
          {resource.data?.length === 0 ? (
            <p className={s.none}>
              <CalendarClock size={18} aria-hidden="true" />
              Chưa có ngày ngoại lệ nào. Mọi ngày theo lịch tuần.
            </p>
          ) : (
            <ul className={s.exList}>
              {resource.data?.map((x) => {
                const d = new Date(x.date + "T00:00:00");
                return (
                  <li key={x.date}>
                    <span
                      className={
                        s.cal + " " + (x.mode === "CLOSED" ? s.calOff : "")
                      }
                      aria-hidden="true"
                    >
                      <small>Th {d.getMonth() + 1}</small>
                      {d.getDate()}
                    </span>
                    <div className={s.exText}>
                      <strong>
                        {x.mode === "CLOSED"
                          ? "Nghỉ đón khách"
                          : "Mở " + ranges(x.hours)}
                      </strong>
                      <small>
                        {dayNames[d.getDay()]}, {date(x.date)}
                        {x.reason ? " · " + x.reason : ""}
                      </small>
                    </div>
                    <button
                      type="button"
                      className={s.iconBtn + " " + s.danger}
                      aria-label={"Xóa ngày ngoại lệ " + date(x.date)}
                      title="Xóa"
                      onClick={() => setRemove(x)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </ApiState>
        <Feedback mutation={remover} />
      </section>

      <section className={s.card} aria-labelledby="exception-form">
        <header className={s.head}>
          <h2 id="exception-form">Thêm hoặc thay một ngày</h2>
          <p>Chọn ngày đã có để ghi đè.</p>
        </header>
        <form
          key={formKey}
          className={s.exForm}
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
          <div className={s.segment} role="radiogroup" aria-label="Hình thức">
            {[
              ["CLOSED", CalendarOff, "Nghỉ cả ngày"],
              ["OPEN", CalendarClock, "Mở giờ riêng"],
            ].map(([key, Icon, label]) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={mode === key}
                onClick={() => setMode(key)}
              >
                {mode === key ? (
                  <CheckIcon size={16} aria-hidden="true" />
                ) : (
                  <Icon size={16} aria-hidden="true" />
                )}
                {label}
              </button>
            ))}
          </div>
          <Field label="Ngày" name="date" type="date" min={from} required />
          {mode === "OPEN" && (
            <div className={s.ranges}>
              <RangeRows list={list} label="Ngày ngoại lệ" onChange={setList} />
            </div>
          )}
          <Field
            label="Lý do"
            name="reason"
            maxLength={200}
            placeholder="VD: Ra lò, nghỉ Tết"
          />
          <Feedback mutation={mutation} />
          <Button type="submit" disabled={mutation.pending}>
            <Save size={18} aria-hidden="true" />
            Lưu ngày ngoại lệ
          </Button>
        </form>
        <p className={s.tip}>
          <Info size={14} aria-hidden="true" />
          Cờ “có đón khách” đặt ở <Link to="/xuong/ho-so">Hồ sơ xưởng</Link>.
        </p>
      </section>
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
    </aside>
  );
}
