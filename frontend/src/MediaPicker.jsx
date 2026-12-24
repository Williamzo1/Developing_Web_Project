import React, { useRef } from "react";
import { api, ApiError } from "./api";
import { useMutation } from "./useApi";
import { trackUploads, discardUploads } from "./uploads";
import { ChevronLeft, ChevronRight, X, ImagePlus } from "lucide-react";
import { Photo, Feedback } from "./UI";
import s from "./MediaPicker.module.css";
export default function MediaPicker({
  images = [],
  onChange,
  label = "Bộ ảnh",
  single = false,
}) {
  const ref = useRef();
  const mutation = useMutation();
  async function upload(files) {
    if (!files.length) return;
    const r = await mutation.execute(async () => {
      if (files.length > 10)
        throw new ApiError(400, { message: "Mỗi lần tải tối đa 10 ảnh." });
      if (
        [...files].some(
          (f) =>
            !["image/jpeg", "image/png"].includes(f.type) ||
            f.size > 5 * 1024 * 1024,
        )
      )
        throw new ApiError(400, {
          message: "Chọn ảnh JPEG/PNG, tối đa 5 MB mỗi ảnh.",
        });
      const form = new FormData();
      [...files].forEach((f) => form.append("files", f));
      return api("/api/media", { method: "POST", body: form });
    });
    if (r.ok) {
      trackUploads(r.data);
      onChange(single ? r.data.slice(0, 1) : [...images, ...r.data]);
      if (single) discardUploads(images); // ảnh mới thay chỗ ảnh cũ
    }
    ref.current.value = "";
  }
  function remove(i) {
    onChange(images.filter((_, n) => n !== i));
    discardUploads([images[i]]);
  }
  function move(i, delta) {
    const next = [...images];
    [next[i], next[i + delta]] = [next[i + delta], next[i]];
    onChange(next);
  }
  return (
    <fieldset className={s.picker} disabled={mutation.pending}>
      <legend>{label}</legend>
      <p className="muted">
        <small>
          JPEG hoặc PNG, tối đa 5 MB/ảnh và 10 ảnh/lần. Ảnh đầu tiên làm ảnh
          bìa. Lưu nội dung để áp dụng thứ tự và các ảnh đã chọn.
        </small>
      </p>
      <div className={s.grid}>
        {images.map((image, i) => (
          <div key={image.id} className={s.item}>
            <Photo image={image} size="thumb" alt={"Ảnh " + (i + 1)} />
            {!single && i === 0 && images.length > 1 && (
              <span className={s.cover}>Ảnh bìa</span>
            )}
            <div className={s.controls}>
              {!single && (
                <>
                  <button
                    type="button"
                    disabled={!i}
                    onClick={() => move(i, -1)}
                    aria-label={"Đưa ảnh " + (i + 1) + " lên trước"}
                    title="Lên trước"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={i === images.length - 1}
                    onClick={() => move(i, 1)}
                    aria-label={"Đưa ảnh " + (i + 1) + " ra sau"}
                    title="Ra sau"
                  >
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </>
              )}
              <button
                type="button"
                className={s.remove}
                onClick={() => remove(i)}
                aria-label={"Bỏ chọn ảnh " + (i + 1)}
                title="Bỏ chọn"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
        <label className={s.upload}>
          <ImagePlus size={26} strokeWidth={1.6} aria-hidden="true" />
          <span>
            {mutation.pending
              ? "Đang tải ảnh…"
              : images.length
                ? "Thêm ảnh"
                : "Chọn ảnh để tải lên"}
          </span>
          <small>JPEG/PNG · tối đa 5 MB</small>
          <input
            ref={ref}
            type="file"
            accept="image/jpeg,image/png"
            multiple={!single}
            onChange={(e) => upload(e.target.files)}
          />
        </label>
      </div>
      <Feedback mutation={mutation} />
    </fieldset>
  );
}
