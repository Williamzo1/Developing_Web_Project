import React, { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "./api";
import { useApi, useMutation } from "./useApi";
import {
  ApiState,
  Button,
  Field,
  Feedback,
  Confirm,
  Dialog,
  Gallery,
  Photo,
} from "./UI";
import { PortalHeading, Panel } from "./Portal";
import { items, date, normalize } from "./format";
import {
  StatGrid,
  StatTile,
  Section,
  ItemList,
  ListItem,
  StatusBadge,
  EmptyState,
} from "./PortalKit";
import {
  Store,
  Package,
  Layers,
  ClipboardList,
  Users,
  CheckCircle2,
  Flag,
  Newspaper,
  Sparkles,
  Search,
  Eye,
  EyeOff,
  Lock,
  LockOpen,
  UserPlus,
  MapPin,
  Phone,
  ExternalLink,
  Tags,
  Pencil,
  Trash2,
  Save,
  ShieldCheck,
  Check as CheckIcon,
} from "lucide-react";
import s from "./Admin.module.css";
import a from "./AdminPages.module.css";
export function AdminHome() {
  const resource = useApi("/api/admin/stats");
  const workshops = useApi("/api/admin/workshops");
  const reports = useApi("/api/admin/reports?status=PENDING&page=0&size=5");
  const d = resource.data;
  const pending = (workshops.data || []).filter(
    (w) => !w.approved && !w.lockedAt,
  );
  const openReports = items(reports.data);
  const reportTotal = reports.data?.totalElements ?? openReports.length;
  const todo = pending.length + (reports.data ? reportTotal : 0);
  return (
    <>
      <PortalHeading
        eyebrow="Ban quản lý làng nghề"
        title="Tổng quan"
        description="Số liệu toàn nền tảng và những việc đang chờ duyệt. Nội dung báo giá riêng tư không hiển thị ở đây."
      />
      <ApiState resource={resource}>
        <StatGrid>
          <StatTile
            icon={Store}
            tone="terracotta"
            label="Xưởng đã duyệt"
            value={d?.approvedWorkshops}
            hint={d ? "trên tổng " + d.totalWorkshops + " xưởng" : null}
            to="/quan-tri/ho-gia-dinh"
          />
          <StatTile
            icon={Package}
            tone="ochre"
            label="Sản phẩm"
            value={d?.totalProducts}
          />
          <StatTile
            icon={Layers}
            tone="moss"
            label="Lô hàng"
            value={d?.totalBatches}
          />
          <StatTile
            icon={ClipboardList}
            tone="celadon"
            label="Yêu cầu mua sỉ"
            value={d?.totalQuoteRequests}
          />
          <StatTile
            icon={Users}
            tone="clay"
            label="Tài khoản người mua"
            value={d?.totalBuyers}
          />
        </StatGrid>
      </ApiState>
      <Section title={todo > 0 ? "Cần xử lý (" + todo + ")" : "Cần xử lý"}>
        <ApiState resource={workshops}>
          {pending.length === 0 && openReports.length === 0 ? (
            <EmptyState icon={CheckCircle2} title="Không còn việc tồn đọng">
              Mọi xưởng đã được duyệt và chưa có báo cáo vi phạm mới.
            </EmptyState>
          ) : (
            <ItemList label="Việc cần xử lý">
              {pending.map((w) => (
                <ListItem
                  key={"w" + w.id}
                  icon={Store}
                  to="/quan-tri/ho-gia-dinh"
                  title={w.name}
                  meta={["Tài khoản " + w.username]}
                  status={<StatusBadge tone="ochre">Chờ phê duyệt</StatusBadge>}
                />
              ))}
              {openReports.map((r) => (
                <ListItem
                  key={"r" + r.id}
                  icon={Flag}
                  to="/quan-tri/bao-cao"
                  title={r.targetTitle || "Báo cáo vi phạm #" + r.id}
                  meta={[
                    { PRODUCT: "Sản phẩm", BATCH: "Lô hàng", NEWS: "Tin tức" }[
                      r.targetType
                    ],
                    r.createdAt ? "Gửi " + date(r.createdAt) : null,
                  ]}
                  status={
                    <StatusBadge tone="terracotta">Báo cáo mới</StatusBadge>
                  }
                />
              ))}
              {reportTotal > openReports.length && (
                <ListItem
                  icon={Flag}
                  to="/quan-tri/bao-cao"
                  title={
                    "Còn " +
                    (reportTotal - openReports.length) +
                    " báo cáo khác"
                  }
                />
              )}
            </ItemList>
          )}
        </ApiState>
      </Section>
      <Section title="Lối tắt">
        <ItemList label="Lối tắt quản trị">
          <ListItem
            icon={Store}
            to="/quan-tri/ho-gia-dinh"
            title="Quản lý xưởng"
            meta={["Cấp tài khoản, duyệt và khóa xưởng"]}
          />
          <ListItem
            icon={Newspaper}
            to="/quan-tri/tin-tuc"
            title="Tin tức làng nghề"
            meta={["Viết, đăng và rút bài"]}
          />
          <ListItem
            icon={Sparkles}
            to="/quan-tri/noi-bat"
            title="Nội dung nổi bật"
            meta={["Chọn xưởng, sản phẩm, lô cho trang chủ"]}
          />
        </ItemList>
      </Section>
      <MediaCleanup />
    </>
  );
}
function MediaCleanup() {
  const mutation = useMutation();
  return (
    <Panel title="Dọn tệp ảnh">
      <p className="muted">
        Thử xóa lại các tệp ảnh đã gỡ khỏi nội dung nhưng chưa xóa được khỏi bộ
        nhớ (tối đa 100 tệp mỗi lần).
      </p>
      <Feedback mutation={mutation} />
      <Button
        tone="brown"
        disabled={mutation.pending}
        onClick={() =>
          mutation.execute(async () => {
            const r = await api("/api/admin/media/cleanup", { method: "POST" });
            return r;
          }, "Đã chạy dọn tệp ảnh.")
        }
      >
        {mutation.pending ? "Đang dọn…" : "Chạy dọn tệp"}
      </Button>
    </Panel>
  );
}
const workshopTabs = [
  ["all", "Tất cả", () => true],
  ["pending", "Chờ duyệt", (w) => !w.approved && !w.lockedAt],
  ["approved", "Đã duyệt", (w) => w.approved && !w.lockedAt],
  ["locked", "Đang khóa", (w) => !!w.lockedAt],
];
export function AdminWorkshops() {
  const resource = useApi("/api/admin/workshops");
  const mutation = useMutation();
  const provision = useMutation();
  const [action, setAction] = useState(null);
  const [reason, setReason] = useState("");
  const [review, setReview] = useState(null);
  const [tab, setTab] = useState("all");
  const [term, setTerm] = useState("");
  const all = resource.data || [];
  const needle = normalize(term.trim());
  const shown = all
    .filter(workshopTabs.find(([k]) => k === tab)[2])
    .filter(
      (w) =>
        !needle ||
        normalize(w.name).includes(needle) ||
        normalize(w.username || "").includes(needle),
    );
  return (
    <>
      <PortalHeading
        title="Quản lý xưởng"
        description="Cấp tài khoản cho nghệ nhân, xem hồ sơ rồi duyệt để xưởng xuất hiện công khai. Khóa xưởng khi vi phạm."
      />
      <div className={a.layout}>
        <div className={a.main}>
          <div className={a.toolbar}>
            <div className={a.tabs} role="group" aria-label="Lọc theo trạng thái">
              {workshopTabs.map(([key, label, test]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={tab === key}
                  onClick={() => setTab(key)}
                >
                  {label}
                  <em>{all.filter(test).length}</em>
                </button>
              ))}
            </div>
            <label className={a.search}>
              <Search size={16} aria-hidden="true" />
              <span className="sr-only">Tìm xưởng</span>
              <input
                type="search"
                value={term}
                placeholder="Tìm theo tên xưởng hoặc tên đăng nhập"
                onChange={(e) => setTerm(e.target.value)}
              />
            </label>
          </div>
          <Feedback mutation={mutation} />
          <ApiState resource={resource}>
            {shown.length === 0 ? (
              <EmptyState icon={Store} title="Không có xưởng nào">
                {all.length === 0
                  ? "Cấp tài khoản nghệ nhân đầu tiên ở khung bên phải."
                  : "Không có xưởng khớp bộ lọc hiện tại."}
              </EmptyState>
            ) : (
              <ItemList label="Danh sách xưởng">
                {shown.map((w) => (
                  <ListItem
                    key={w.id}
                    icon={Store}
                    title={w.name}
                    meta={["@" + w.username]}
                    status={
                      w.lockedAt ? (
                        <StatusBadge tone="terracotta">Đang khóa</StatusBadge>
                      ) : w.approved ? (
                        <StatusBadge tone="celadon">Đã duyệt</StatusBadge>
                      ) : (
                        <StatusBadge tone="ochre">Chờ duyệt</StatusBadge>
                      )
                    }
                    aside={
                      <div className={a.rowActions}>
                        <button
                          type="button"
                          className={a.mini}
                          onClick={() => setReview(w)}
                        >
                          <Eye size={14} aria-hidden="true" />
                          Hồ sơ
                        </button>
                        {!w.approved && (
                          <button
                            type="button"
                            className={a.mini + " " + a.miniPrimary}
                            onClick={() =>
                              setAction({
                                w,
                                kind: "approve",
                                title: "Phê duyệt xưởng?",
                              })
                            }
                          >
                            <CheckCircle2 size={14} aria-hidden="true" />
                            Duyệt
                          </button>
                        )}
                        {w.lockedAt ? (
                          <button
                            type="button"
                            className={a.mini}
                            onClick={() =>
                              setAction({
                                w,
                                kind: "unlock",
                                title: "Mở khóa xưởng?",
                              })
                            }
                          >
                            <LockOpen size={14} aria-hidden="true" />
                            Mở khóa
                          </button>
                        ) : (
                          <button
                            type="button"
                            className={a.mini + " " + a.miniDanger}
                            onClick={() => {
                              setReason("");
                              setAction({
                                w,
                                kind: "lock",
                                title: "Khóa xưởng này?",
                              });
                            }}
                          >
                            <Lock size={14} aria-hidden="true" />
                            Khóa
                          </button>
                        )}
                      </div>
                    }
                  />
                ))}
              </ItemList>
            )}
          </ApiState>
        </div>
        <aside className={a.card + " " + a.sticky}>
          <header className={a.cardHead}>
            <span className={a.cardIcon} aria-hidden="true">
              <UserPlus size={22} />
            </span>
            <div>
              <h2>Cấp tài khoản nghệ nhân</h2>
              <p>Xưởng mới cần được duyệt trước khi đăng nhập.</p>
            </div>
          </header>
          <form
            className={a.form}
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const f = new FormData(form);
              const r = await provision.execute(
                () =>
                  api("/api/admin/workshops", {
                    method: "POST",
                    body: {
                      workshopName: f.get("workshopName").trim(),
                      username: f.get("username").trim(),
                      password: f.get("password"),
                    },
                  }),
                "Đã cấp tài khoản. Xưởng cần được phê duyệt trước khi đăng nhập.",
              );
              if (r.ok) {
                form.reset();
                resource.reload();
              }
            }}
          >
            <Field
              label="Tên xưởng"
              name="workshopName"
              required
              maxLength={160}
            />
            <Field
              label="Tên đăng nhập"
              name="username"
              pattern="[a-z0-9-]{3,60}"
              required
              autoComplete="off"
              hint="3–60 chữ thường, số và dấu gạch ngang."
            />
            <Field
              label="Mật khẩu ban đầu"
              name="password"
              type="password"
              required
              minLength={10}
              autoComplete="new-password"
              hint="Tối thiểu 10 ký tự, tối đa 72 byte."
            />
            <Feedback mutation={provision} />
            <Button type="submit" disabled={provision.pending}>
              <UserPlus size={18} aria-hidden="true" />
              {provision.pending ? "Đang cấp…" : "Cấp tài khoản"}
            </Button>
          </form>
        </aside>
      </div>
      <ProfileReview workshop={review} onClose={() => setReview(null)} />
      <Confirm
        open={!!action}
        title={action?.title}
        onClose={() => setAction(null)}
        pending={mutation.pending}
        onConfirm={async () => {
          const r = await mutation.execute(
            () =>
              api("/api/admin/workshops/" + action.w.id + "/" + action.kind, {
                method: "POST",
                body: action.kind === "lock" ? { reason } : void 0,
              }),
            "Đã cập nhật trạng thái xưởng.",
          );
          if (r.ok) {
            setAction(null);
            resource.reload();
          }
        }}
      >
        {action?.w.name}
        {action?.kind === "lock" && (
          <Field
            label="Lý do khóa"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
            maxLength={500}
          />
        )}
      </Confirm>
    </>
  );
}
function ProfileReview({ workshop, onClose }) {
  const resource = useApi(
    workshop ? "/api/admin/workshops/" + workshop.id + "/profile" : null,
  );
  const p = resource.data;
  return (
    <Dialog
      open={!!workshop}
      onClose={onClose}
      title={"Hồ sơ · " + (workshop?.name || "")}
    >
      {workshop && (
        <ApiState resource={resource}>
          {p && (
            <div className="stack">
              <Gallery
                images={[p.coverImage, ...(p.images || [])].filter(Boolean)}
                title={p.name}
              />
              <div className={a.profileCounts}>
                {p.lockedAt ? (
                  <StatusBadge tone="terracotta">Đang khóa</StatusBadge>
                ) : p.approved ? (
                  <StatusBadge tone="celadon">Đã duyệt</StatusBadge>
                ) : (
                  <StatusBadge tone="ochre">Chờ duyệt</StatusBadge>
                )}
                <StatusBadge tone={p.acceptsVisitors ? "moss" : "muted"}>
                  {p.acceptsVisitors
                    ? "Nhận khách tham quan"
                    : "Không nhận khách"}
                </StatusBadge>
              </div>
              <dl className={a.profileFacts}>
                {p.address && (
                  <div>
                    <dt>
                      <MapPin size={16} aria-label="Địa chỉ" />
                    </dt>
                    <dd>{p.address}</dd>
                  </div>
                )}
                {(p.phone || p.contactEmail) && (
                  <div>
                    <dt>
                      <Phone size={16} aria-label="Liên hệ" />
                    </dt>
                    <dd>
                      {[p.phone, p.contactEmail].filter(Boolean).join(" · ")}
                    </dd>
                  </div>
                )}
              </dl>
              {p.description && <p className="prose">{p.description}</p>}
              {p.familyHistory && (
                <>
                  <h3>Câu chuyện gia đình</h3>
                  <p className="prose">{p.familyHistory}</p>
                </>
              )}
              <div className={a.profileCounts}>
                <span>{p.products?.length || 0} sản phẩm</span>
                <span>{p.publicBatches?.length || 0} lô công khai</span>
                <span>{p.certificates?.length || 0} chứng nhận</span>
              </div>
              {!p.description && !p.familyHistory && (
                <p className="muted">
                  Xưởng chưa viết giới thiệu hay câu chuyện gia đình.
                </p>
              )}
              {p.slug && p.approved && !p.lockedAt && (
                <Button
                  tone="brown"
                  to={"/nghe-nhan/" + p.slug}
                  target="_blank"
                >
                  <ExternalLink size={18} aria-hidden="true" />
                  Mở trang công khai
                </Button>
              )}
            </div>
          )}
        </ApiState>
      )}
    </Dialog>
  );
}
export function AdminTags() {
  const resource = useApi("/api/admin/tags");
  const mutation = useMutation();
  const remover = useMutation();
  const [edit, setEdit] = useState(null);
  const [remove, setRemove] = useState(null);
  const list = resource.data || [];
  return (
    <>
      <PortalHeading
        title="Tag sản phẩm"
        description="Tag dùng để lọc sản phẩm và kết nối yêu cầu mua sỉ “gửi theo tag” với các xưởng phù hợp."
      />
      <div className={a.layout}>
        <div className={a.main}>
          <Feedback mutation={remover} />
          <ApiState resource={resource}>
            {list.length === 0 ? (
              <EmptyState icon={Tags} title="Chưa có tag nào">
                Thêm tag đầu tiên ở khung bên phải.
              </EmptyState>
            ) : (
              <ul className={a.tagGrid} aria-label="Danh sách tag">
                {list.map((tag) => (
                  <li
                    key={tag.id}
                    className={
                      a.tag + (edit?.id === tag.id ? " " + a.tagEditing : "")
                    }
                  >
                    <div>
                      <strong>{tag.name}</strong>
                      <code>{tag.slug}</code>
                    </div>
                    <button
                      type="button"
                      className={a.iconBtn}
                      aria-label={"Sửa tag " + tag.name}
                      title="Sửa"
                      onClick={() => setEdit(tag)}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className={a.iconBtn + " " + a.iconDanger}
                      aria-label={"Xóa tag " + tag.name}
                      title="Xóa"
                      onClick={() => setRemove(tag)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </ApiState>
        </div>
        <aside className={a.card + " " + a.sticky}>
          <header className={a.cardHead}>
            <span className={a.cardIcon} aria-hidden="true">
              {edit ? <Pencil size={22} /> : <Tags size={22} />}
            </span>
            <div>
              <h2>{edit ? "Sửa tag" : "Thêm tag"}</h2>
              <p>
                {edit
                  ? "Đổi tên không làm mất liên kết với sản phẩm."
                  : "Đường dẫn ngắn dùng trong URL lọc sản phẩm."}
              </p>
            </div>
          </header>
          <form
            key={edit?.id || "new"}
            className={a.form}
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const f = new FormData(form);
              const r = await mutation.execute(
                () =>
                  api("/api/admin/tags" + (edit ? "/" + edit.id : ""), {
                    method: edit ? "PUT" : "POST",
                    body: {
                      name: f.get("name").trim(),
                      slug: f.get("slug").trim(),
                    },
                  }),
                "Đã lưu tag.",
              );
              if (r.ok) {
                form.reset();
                setEdit(null);
                resource.reload();
              }
            }}
          >
            <Field
              label="Tên tag"
              name="name"
              defaultValue={edit?.name || ""}
              required
              maxLength={120}
              placeholder="VD: Men rạn"
            />
            <Field
              label="Đường dẫn ngắn"
              name="slug"
              defaultValue={edit?.slug || ""}
              required
              pattern="[a-z0-9-]+"
              maxLength={120}
              placeholder="men-ran"
              hint="Chữ thường không dấu, số và dấu gạch ngang."
            />
            <Feedback mutation={mutation} />
            <div className={a.formActions}>
              <Button type="submit" disabled={mutation.pending}>
                <Save size={18} aria-hidden="true" />
                Lưu tag
              </Button>
              {edit && (
                <Button tone="brown" onClick={() => setEdit(null)}>
                  Hủy sửa
                </Button>
              )}
            </div>
          </form>
        </aside>
      </div>
      <Confirm
        open={!!remove}
        title="Xóa tag này?"
        onClose={() => setRemove(null)}
        pending={remover.pending}
        onConfirm={async () => {
          const r = await remover.execute(
            () => api("/api/admin/tags/" + remove.id, { method: "DELETE" }),
            "Đã xóa tag.",
          );
          setRemove(null);
          if (r.ok) {
            if (edit?.id === remove.id) setEdit(null);
            resource.reload();
          }
        }}
      >
        Tag đang được sử dụng sẽ không thể xóa. <strong>{remove?.name}</strong>
      </Confirm>
    </>
  );
}
export function AdminFeatured() {
  const home = useApi("/api/home");
  const workshops = useApi("/api/workshops", { all: true });
  const products = useApi("/api/products/page", { all: true });
  const batches = useApi("/api/batches", { all: true });
  return (
    <>
      <PortalHeading
        title="Nội dung nổi bật"
        description="Chọn nghệ nhân, sản phẩm và lô công khai xuất hiện trên trang chủ. Bấm vào thẻ để chọn hoặc bỏ chọn."
      />
      <ApiState resource={home}>
        <ApiState resource={workshops}>
          <ApiState resource={products}>
            <ApiState resource={batches}>
              {home.data && (
                <FeaturedForm
                  home={home.data}
                  workshops={items(workshops.data)}
                  products={items(products.data)}
                  batches={items(batches.data)}
                />
              )}
            </ApiState>
          </ApiState>
        </ApiState>
      </ApiState>
    </>
  );
}
function FeaturedForm({ home, workshops, products, batches }) {
  const mutation = useMutation();
  const [selection, setSelection] = useState({
    workshopIds: home.featuredWorkshops.map((i) => i.id),
    productIds: home.featuredProducts.map((i) => i.id),
    batchIds: home.featuredBatches.map((i) => i.id),
  });
  const toggle = (key, id) =>
    setSelection({
      ...selection,
      [key]: selection[key].includes(id)
        ? selection[key].filter((x) => x !== id)
        : [...selection[key], id],
    });
  const total =
    selection.workshopIds.length +
    selection.productIds.length +
    selection.batchIds.length;
  return (
    <form
      className={a.main}
      onSubmit={async (e) => {
        e.preventDefault();
        await mutation.execute(
          () => api("/api/admin/featured", { method: "PUT", body: selection }),
          "Đã cập nhật nội dung nổi bật.",
        );
      }}
    >
      {[
        ["workshopIds", "Nghệ nhân", workshops, Store, () => null],
        ["productIds", "Sản phẩm", products, Package, (v) => v.workshopName],
        [
          "batchIds",
          "Lô công khai",
          batches,
          Layers,
          (v) => [v.publicCode, v.quantity && v.quantity + " " + (v.unit || "")]
            .filter(Boolean)
            .join(" · "),
        ],
      ].map(([key, label, values, Icon, sub]) => (
        <section key={key} className={a.card} aria-labelledby={"pick-" + key}>
          <header className={a.pickHead}>
            <h2 id={"pick-" + key}>{label}</h2>
            <span>
              Đã chọn {selection[key].length}/{values.length}
            </span>
          </header>
          {values.length ? (
            <div className={a.picks}>
              {values.map((v) => {
                const on = selection[key].includes(v.id);
                return (
                  <button
                    key={v.id}
                    type="button"
                    className={a.pick}
                    aria-pressed={on}
                    onClick={() => toggle(key, v.id)}
                  >
                    <span className={a.pickThumb} aria-hidden="true">
                      {v.coverImage ? (
                        <Photo image={v.coverImage} alt="" size="thumb" />
                      ) : (
                        <Icon size={20} />
                      )}
                    </span>
                    <span className={a.pickText}>
                      <strong>{v.name || v.code}</strong>
                      {sub(v) && <small>{sub(v)}</small>}
                    </span>
                    <span className={a.pickMark} aria-hidden="true">
                      {on && <CheckIcon size={13} strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="muted">Chưa có nội dung công khai.</p>
          )}
        </section>
      ))}
      <Feedback mutation={mutation} />
      <div className={a.saveBar}>
        <p>
          <Sparkles size={16} aria-hidden="true" /> {total} mục sẽ hiện trên
          trang chủ
        </p>
        <Button type="submit" disabled={mutation.pending}>
          <Save size={18} aria-hidden="true" />
          {mutation.pending ? "Đang lưu…" : "Lưu lựa chọn nổi bật"}
        </Button>
      </div>
    </form>
  );
}
export function AdminModeration() {
  const mutation = useMutation();
  const products = useApi("/api/products/page", { all: true });
  const batches = useApi("/api/batches", { all: true });
  const [type, setType] = useState("products");
  const [selected, setSelected] = useState(null);
  const [term, setTerm] = useState("");
  const resource = type === "products" ? products : batches;
  const needle = normalize(term.trim());
  const list = items(resource.data).filter(
    (v) =>
      !needle ||
      normalize((v.name || "") + " " + (v.code || "") + " " + (v.publicCode || "") + " " + (v.workshopName || "")).includes(needle),
  );
  return (
    <>
      <PortalHeading
        title="Hậu kiểm nội dung"
        description="Ẩn sản phẩm hoặc lô công khai vi phạm. Khu vực này không hiển thị lô riêng tư hay nội dung báo giá."
      />
      <div className={a.main}>
        <div className={a.toolbar}>
          <div className={a.tabs} role="group" aria-label="Loại nội dung">
            {[
              ["products", "Sản phẩm", products],
              ["batches", "Lô công khai", batches],
            ].map(([key, label, r]) => (
              <button
                key={key}
                type="button"
                aria-pressed={type === key}
                onClick={() => {
                  setType(key);
                  setTerm("");
                }}
              >
                {label}
                {r.data && <em>{items(r.data).length}</em>}
              </button>
            ))}
          </div>
          <label className={a.search}>
            <Search size={16} aria-hidden="true" />
            <span className="sr-only">Tìm nội dung</span>
            <input
              type="search"
              value={term}
              placeholder={
                type === "products"
                  ? "Tìm theo tên sản phẩm hoặc xưởng"
                  : "Tìm theo tên hoặc mã lô"
              }
              onChange={(e) => setTerm(e.target.value)}
            />
          </label>
        </div>
        <Feedback mutation={mutation} />
        <ApiState resource={resource}>
          {list.length === 0 ? (
            <EmptyState icon={ShieldCheck} title="Không có nội dung nào">
              {term
                ? "Không có nội dung khớp từ khóa."
                : "Chưa có nội dung công khai loại này."}
            </EmptyState>
          ) : (
            <ItemList label="Nội dung công khai">
              {list.map((v) => (
                <ListItem
                  key={v.id}
                  image={v.coverImage}
                  icon={type === "products" ? Package : Layers}
                  title={v.name || v.code}
                  meta={
                    type === "products"
                      ? [v.workshopName, v.categoryName]
                      : [v.publicCode, v.availableFrom && "Từ " + date(v.availableFrom)]
                  }
                  aside={
                    <div className={a.rowActions}>
                      <Link
                        className={a.mini}
                        to={
                          type === "products"
                            ? "/san-pham/" + v.slug
                            : "/lo/" + v.publicCode
                        }
                        target="_blank"
                      >
                        <ExternalLink size={14} aria-hidden="true" />
                        Xem
                      </Link>
                      <button
                        type="button"
                        className={a.mini + " " + a.miniDanger}
                        disabled={mutation.pending}
                        onClick={() => setSelected(v)}
                      >
                        <EyeOff size={14} aria-hidden="true" />
                        Ẩn
                      </button>
                    </div>
                  }
                />
              ))}
            </ItemList>
          )}
        </ApiState>
      </div>
      <Confirm
        open={!!selected}
        title="Ẩn nội dung công khai?"
        onClose={() => setSelected(null)}
        pending={mutation.pending}
        onConfirm={async () => {
          const r = await mutation.execute(
            () =>
              api("/api/admin/" + type + "/" + selected.id + "/hide", {
                method: "POST",
              }),
            "Đã ẩn nội dung.",
          );
          setSelected(null);
          if (r.ok) resource.reload();
        }}
      >
        <strong>{selected?.name || selected?.code}</strong> sẽ không còn hiển
        thị trên website công khai.
      </Confirm>
    </>
  );
}
