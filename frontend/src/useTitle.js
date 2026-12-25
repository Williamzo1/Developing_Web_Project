import { useEffect } from "react";
const DEFAULT_TITLE = "vCraft · Gốm thủ công, chuyện từ những bàn tay";
// Đặt tiêu đề tab theo trang; rời trang thì trả về tiêu đề chung.
export function useTitle(title) {
  useEffect(() => {
    if (!title) return undefined;
    document.title = title + " · vCraft";
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title]);
}
