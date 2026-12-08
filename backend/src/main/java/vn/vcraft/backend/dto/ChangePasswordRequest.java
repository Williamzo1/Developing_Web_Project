package vn.vcraft.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import vn.vcraft.backend.validation.Utf8Bytes;

/** Không trim mật khẩu: khoảng trắng có thể là một phần mật khẩu của người dùng. */
public record ChangePasswordRequest(
        @NotBlank @Utf8Bytes(max = 72) String currentPassword,
        @NotBlank @Size(min = 8, message = "Mật khẩu mới tối thiểu 8 ký tự.")
        @Utf8Bytes(max = 72) String newPassword
) {}
