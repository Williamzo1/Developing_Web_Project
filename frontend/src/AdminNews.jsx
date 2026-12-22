import React, { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  Newspaper,
  Plus,
  Eye,
  EyeOff,
  Save,
  Trash2,
  CalendarDays,
  MapPin,
  Send,
  Check as CheckIcon,
} from "lucide-react";
import { api, query } from "./api";
import { useApi, useMutation } from "./useApi";
import {
  ApiState,
  Button,
  Field,
  Feedback,
  Pagination,
  Confirm,
} from "./UI";
import { PortalHeading } from "./Portal";
import { ItemList, ListItem, StatusBadge, EmptyState } from "./PortalKit";
import MediaPicker from "./MediaPicker";
import { items, date, dateTime, newsKinds } from "./format";
import f from "./QuoteEditor.module.css";
import b from "./BatchEditor.module.css";
import a from "./AdminPages.module.css";

const newsStatus = (n) =>
  n.hidden ? (
    <StatusBadge tone="muted">Đang ẩn</StatusBadge>
  ) : n.publishedAt ? (
    <StatusBadge tone="celadon">Đã công bố</StatusBadge>
  ) : (
    <StatusBadge tone="neutral">Bản nháp</StatusBadge>
  );

export function AdminNewsList() {
  const [page, setPage] = useState(0);
  const resource = useApi(query("/api/admin/news", { page, size: 12 }));
  const mutation = useMutation();
  const [toggle, setToggle] = useState(null);
  const list = items(resource.data);
  return (
    <>
      <PortalHeading
        title="Tin tức cộng đồng"
        description="Soạn bài viết, thông báo sự kiện và công bố thông tin cho làng nghề."
      >
        <Button to="/quan-tri/tin-tuc/moi">
          <Plus size={18} aria-hidden="true" />
          Viết tin mới
        </Button>
      </PortalHeading>
      <div className={a.main}>
        <Feedback mutation={mutation} />
        <ApiState resource={resource}>
          {list.length === 0 ? (
            <EmptyState
              icon={Newspaper}
              title="Chưa có bài viết nào"
              action={
                <Button to="/quan-tri/tin-tuc/moi">
                  <Plus size={18} aria-hidden="true" />
                  Viết tin đầu tiên
                </Button>
              }
            >
              Tin tức giúp khách theo dõi sự kiện, phiên chợ gốm và hoạt động
              của làng nghề.
            </EmptyState>
          ) : (
            <ItemList label="Bài viết">
              {list.map((n) => (
                <ListItem
                  key={n.id}
                  image={n.coverImage}
                  icon={n.kind === "EVENT" ? CalendarDays : Newspaper}
                  title={n.title}
                  meta={[
                    newsKinds[n.kind],
                    n.publishedAt
                      ? "Công bố " + date(n.publishedAt)
                      : "Tạo " + date(n.createdAt),
                  ]}
                  status={newsStatus(n)}
                  aside={
                    <div className={a.rowActions}>
                      <Link
                        to={"/quan-tri/tin-tuc/" + n.id}
                        className={a.mini}
                      >
                        Sửa
                      </Link>
                      <button
                        type="button"
                        className={a.mini}
                        onClick={() => setToggle(n)}
                      >
                        {n.hidden ? (
                          <Eye size={14} aria-hidden="true" />
                        ) : (
                          <EyeOff size={14} aria-hidden="true" />
                        )}
                        {n.hidden ? "Hiện lại" : "Ẩn"}
                      </button>
                    </div>
                  }
                />
              ))}
            </ItemList>
          )}
        </ApiState>
        {resource.data?.totalPages > 1 && (
          <Pagination
            page={page}
            pages={resource.data?.totalPages}
            onChange={setPage}
          />
        )}
      </div>
      <Confirm
        open={!!toggle}
        title={toggle?.hidden ? "Hiện lại bài viết?" : "Ẩn bài viết?"}
        onClose={() => setToggle(null)}
        pending={mutation.pending}
        onConfirm={async () => {
          const r = await mutation.execute(
            () =>
              api(
                "/api/admin/news/" +
                  toggle.id +
                  (toggle.hidden ? "/unhide" : "/hide"),
                { method: "POST" },
              ),
            toggle.hidden ? "Đã hiện lại bài viết." : "Đã ẩn bài viết.",
          );
          setToggle(null);
          if (r.ok) resource.reload();
        }}
      >
        <strong>{toggle?.title}</strong>
        <p>
          {toggle?.hidden
            ? "Bài viết sẽ xuất hiện lại trên website nếu đã được công bố."
            : "Bài viết không còn hiển thị công khai; vẫn giữ nguyên nội dung để hiện lại sau."}
        </p>
      </Confirm>
    </>
  );
}

export function AdminNewsEditor() {
  const { id } = useParams();
  const resource = useApi(
    id ? "/api/admin/news/" + encodeURIComponent(id) : null,
  );
  return (
    <>
      <PortalHeading
        back={["/quan-tri/tin-tuc", "Tin tức cộng đồng"]}
        eyebrow={id ? "Bài viết #" + id : "Bài viết mới"}
        title={id ? "Chỉnh sửa bài viết" : "Viết tin mới"}
      />
      {id ? (
        <ApiState resource={resource}>
          {resource.data && <NewsForm key={id} initial={resource.data} />}
        </ApiState>
      ) : (
        <NewsForm />
      )}
    </>
  );
}

function NewsForm({ initial }) {
  const navigate = useNavigate();
  const mutation = useMutation();
  const [cover, setCover] = useState(
    initial?.coverImage ? [initial.coverImage] : [],
  );
  const [publish, setPublish] = useState(!!initial?.publishedAt);
  const [kind, setKind] = useState(initial?.kind || "OTHER");
  const [title, setTitle] = useState(initial?.title || "");
  const [confirm, setConfirm] = useState(false);
  const localDate = (value) =>
    value
      ? new Date(
          new Date(value).getTime() - new Date().getTimezoneOffset() * 6e4,
        )
          .toISOString()
          .slice(0, 16)
      : "";
  async function save(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = {
      title: f.get("title").trim(),
      body: f.get("body"),
      kind,
      publish,
      coverMediaId: cover[0]?.id || null,
      eventStart: f.get("eventStart")
        ? new Date(f.get("eventStart")).toISOString()
        : null,
      eventEnd: f.get("eventEnd")
        ? new Date(f.get("eventEnd")).toISOString()
        : null,
      eventPlace: f.get("eventPlace") || null,
    };
    const r = await mutation.execute(() =>
      api("/api/admin/news" + (initial ? "/" + initial.id : ""), {
        method: initial ? "PUT" : "POST",
        body,
      }),
    );
    if (r.ok) navigate("/quan-tri/tin-tuc");
  }
  return (
    <>
      <form className={f.layout} onSubmit={save}>
        <div className={f.steps}>
          <section className={f.step} aria-labelledby="news-content">
            <header className={f.stepHead}>
              <span className={f.stepNo} aria-hidden="true">
                1
              </span>
              <h2 id="news-content">Nội dung</h2>
            </header>
            <div className={f.stepBody}>
              <div className={f.chips} role="group" aria-label="Loại tin">
                {Object.entries(newsKinds).map(([k, v]) => (
                  <button
                    key={k}
                    type="button"
                    className={f.chip}
                    aria-pressed={kind === k}
                    onClick={() => setKind(k)}
                  >
                    {kind === k && <CheckIcon size={14} aria-hidden="true" />}
                    {v}
                  </button>
                ))}
              </div>
              <Field
                label="Tiêu đề"
                name="title"
                required
                maxLength={300}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Field
                label="Nội dung"
                name="body"
                multiline
                required
                rows={14}
                defaultValue={initial?.body || ""}
              />
            </div>
          </section>
          {kind === "EVENT" && (
            <section className={f.step} aria-labelledby="news-event">
              <header className={f.stepHead}>
                <span className={f.stepNo} aria-hidden="true">
                  <CalendarDays size={16} />
                </span>
                <h2 id="news-event">Thời gian và địa điểm sự kiện</h2>
              </header>
              <div className={f.stepBody}>
                <div className={f.grid2}>
                  <Field
                    label="Bắt đầu"
                    type="datetime-local"
                    name="eventStart"
                    defaultValue={localDate(initial?.eventStart)}
                  />
                  <Field
                    label="Kết thúc"
                    type="datetime-local"
                    name="eventEnd"
                    defaultValue={localDate(initial?.eventEnd)}
                  />
                </div>
                <Field
                  label="Địa điểm sự kiện"
                  name="eventPlace"
                  maxLength={300}
                  placeholder="VD: Chợ gốm Bát Tràng"
                  defaultValue={initial?.eventPlace || ""}
                />
              </div>
            </section>
          )}
          <section className={f.step} aria-labelledby="news-cover">
            <header className={f.stepHead}>
              <span className={f.stepNo} aria-hidden="true">
                2
              </span>
              <h2 id="news-cover">Ảnh bìa</h2>
            </header>
            <div className={f.stepBody}>
              <MediaPicker
                images={cover}
                onChange={setCover}
                label="Ảnh bìa bài viết"
                single
              />
            </div>
          </section>
        </div>

        <aside className={f.summary}>
          <div className={f.summaryCard}>
            <p className={f.summaryEyebrow}>{newsKinds[kind]}</p>
            <h2>{title.trim() || "Bài viết chưa có tiêu đề"}</h2>
            <dl className={f.summaryFacts}>
              <div>
                <dt>Trạng thái</dt>
                <dd>
                  {initial?.hidden
                    ? "Đang ẩn"
                    : initial?.publishedAt
                      ? "Đã công bố"
                      : "Bản nháp"}
                </dd>
              </div>
              {initial?.publishedAt && (
                <div>
                  <dt>Công bố lúc</dt>
                  <dd>{dateTime(initial.publishedAt)}</dd>
                </div>
              )}
              <div>
                <dt>Ảnh bìa</dt>
                <dd>{cover.length ? "Đã chọn" : "Chưa có"}</dd>
              </div>
              {kind === "EVENT" && (
                <div>
                  <dt>Sự kiện</dt>
                  <dd>
                    <MapPin size={14} aria-hidden="true" />
                    Có thời gian, địa điểm
                  </dd>
                </div>
              )}
            </dl>
            {!initial?.publishedAt && (
              <label className={b.toggle + " " + a.darkToggle}>
                <input
                  type="checkbox"
                  checked={publish}
                  onChange={(e) => setPublish(e.target.checked)}
                />
                <span className={b.toggleTrack} aria-hidden="true" />
                <span className={b.toggleText}>
                  <strong>Công bố khi lưu</strong>
                  <small>
                    {publish
                      ? "Bài hiện trên website ngay sau khi lưu."
                      : "Lưu thành bản nháp, chưa ai thấy."}
                  </small>
                </span>
              </label>
            )}
            <Feedback mutation={mutation} />
            <Button
              type="submit"
              disabled={mutation.pending}
              className={f.submit}
            >
              {publish && !initial?.publishedAt ? (
                <Send size={18} aria-hidden="true" />
              ) : (
                <Save size={18} aria-hidden="true" />
              )}
              {mutation.pending
                ? "Đang lưu…"
                : publish && !initial?.publishedAt
                  ? "Lưu và công bố"
                  : "Lưu bài viết"}
            </Button>
            {initial && (
              <button
                type="button"
                className={a.darkDanger}
                onClick={() => setConfirm(true)}
              >
                <Trash2 size={16} aria-hidden="true" />
                Xóa bài viết
              </button>
            )}
          </div>
        </aside>
      </form>
      <Confirm
        open={confirm}
        title="Xóa hẳn bài viết?"
        onClose={() => setConfirm(false)}
        pending={mutation.pending}
        onConfirm={async () => {
          const r = await mutation.execute(() =>
            api("/api/admin/news/" + initial.id, { method: "DELETE" }),
          );
          if (r.ok) navigate("/quan-tri/tin-tuc");
        }}
      >
        Bài viết sẽ bị xóa và không thể hoàn tác.
      </Confirm>
    </>
  );
}
