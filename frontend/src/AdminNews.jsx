import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api, query } from "./api";
import { useApi, useMutation } from "./useApi";
import {
  ApiState,
  Button,
  Field,
  Check,
  Feedback,
  Pagination,
  Confirm,
  Notice,
} from "./UI";
import { PortalHeading, PortalRow } from "./Portal";
import MediaPicker from "./MediaPicker";
import { items, date, newsKinds } from "./format";
export function AdminNewsList() {
  const [page, setPage] = useState(0);
  const resource = useApi(query("/api/admin/news", { page, size: 12 }));
  return (
    <>
      <PortalHeading
        title="Tin tức cộng đồng"
        description="Soạn bài viết và công bố thông tin cho làng nghề."
      >
        <Button to="/quan-tri/tin-tuc/moi">Viết tin mới</Button>
      </PortalHeading>
      <ApiState resource={resource} empty={items(resource.data).length === 0}>
        {items(resource.data).map((n) => (
          <PortalRow
            key={n.id}
            title={n.title}
            status={n.publishedAt ? "Đã công bố" : "Bản nháp"}
            description={newsKinds[n.kind] + " · " + date(n.createdAt)}
            to={"/quan-tri/tin-tuc/" + n.id}
          />
        ))}
      </ApiState>
      <Pagination
        page={page}
        pages={resource.data?.totalPages}
        onChange={setPage}
      />
    </>
  );
}
export function AdminNewsEditor() {
  const { id } = useParams();
  const resource = useApi(id ? "/api/admin/news" : null, { all: true });
  return (
    <>
      <PortalHeading title={id ? "Chỉnh sửa bài viết" : "Viết tin mới"} />
      {id ? (
        <ApiState resource={resource}>
          {resource.data &&
            (resource.data.find((n) => String(n.id) === id) ? (
              <NewsForm
                key={id}
                initial={resource.data.find((n) => String(n.id) === id)}
              />
            ) : (
              <Notice>Không tìm thấy bài viết.</Notice>
            ))}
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
  const [confirm, setConfirm] = useState(false);
  const localDate = (value) =>
    value
      ? new Date(
          new Date(value).getTime() -
            /* @__PURE__ */ new Date().getTimezoneOffset() * 6e4,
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
      <form className="stack" onSubmit={save}>
        <Field
          label="Tiêu đề"
          name="title"
          required
          maxLength={300}
          defaultValue={initial?.title || ""}
        />
        <Field
          label="Loại tin"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          <select>
            {Object.entries(newsKinds).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Nội dung"
          name="body"
          multiline
          required
          defaultValue={initial?.body || ""}
        />
        {kind === "EVENT" && (
          <>
            <div className="form-grid">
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
              defaultValue={initial?.eventPlace || ""}
            />
          </>
        )}
        <MediaPicker
          images={cover}
          onChange={setCover}
          label="Ảnh bìa bài viết"
          single
        />
        {!initial?.publishedAt ? (
          <Check
            label="Công bố bài viết khi lưu"
            checked={publish}
            onChange={(e) => setPublish(e.target.checked)}
          />
        ) : (
          <p className="badge">Bài viết đã được công bố</p>
        )}
        <Feedback mutation={mutation} />
        <div className="actions">
          <Button type="submit" disabled={mutation.pending}>
            Lưu bài viết
          </Button>
          <Button tone="brown" to="/quan-tri/tin-tuc">
            Về danh sách
          </Button>
          {initial && (
            <Button tone="brown" onClick={() => setConfirm(true)}>
              Xóa bài viết
            </Button>
          )}
        </div>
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
