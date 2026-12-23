package vn.vcraft.backend.exception;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import java.time.Instant;
import java.util.Map;
import java.util.TreeMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import vn.vcraft.backend.dto.ApiErrorResponse;

@RestControllerAdvice
class ApiErrors {
  private static final Logger log = LoggerFactory.getLogger(ApiErrors.class);

  @ExceptionHandler(ApiException.class)
  ResponseEntity<ApiErrorResponse> business(ApiException error, HttpServletRequest request) {
    return response(error.getStatus().value(), error.getCode(), error.getMessage(), request);
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  ResponseEntity<ApiErrorResponse> validation(
          MethodArgumentNotValidException error, HttpServletRequest request) {
    Map<String, String> fields = new TreeMap<>();
    error
            .getBindingResult()
            .getFieldErrors()
            .forEach(
                    field ->
                            fields.merge(
                                    field.getField(),
                                    field.isBindingFailure()
                                            ? "Giá trị phải là số nguyên hợp lệ."
                                            : field.getDefaultMessage() == null
                                            ? "Giá trị không hợp lệ."
                                            : field.getDefaultMessage(),
                                    (left, right) -> left.compareTo(right) <= 0 ? left : right));
    return ResponseEntity.badRequest()
            .contentType(MediaType.APPLICATION_JSON)
            .body(
                    new ApiErrorResponse(
                            Instant.now(),
                            400,
                            "VALIDATION_FAILED",
                            "Vui lòng kiểm tra dữ liệu nhập.",
                            request.getRequestURI(),
                            fields));
  }

  @ExceptionHandler(org.springframework.web.method.annotation.HandlerMethodValidationException.class)
  ResponseEntity<ApiErrorResponse> methodValidation(Exception error, HttpServletRequest request) {
    return response(400,"VALIDATION_FAILED","Vui lòng kiểm tra dữ liệu nhập.",request);
  }

  @ExceptionHandler(ConstraintViolationException.class)
  ResponseEntity<ApiErrorResponse> serviceValidation(
          ConstraintViolationException error, HttpServletRequest request) {
    Map<String, String> fields = new TreeMap<>();
    error
            .getConstraintViolations()
            .forEach(
                    field -> {
                      String path = field.getPropertyPath().toString();
                      String name = path.substring(path.lastIndexOf('.') + 1);
                      fields.putIfAbsent(name, field.getMessage());
                    });
    return ResponseEntity.badRequest()
            .contentType(MediaType.APPLICATION_JSON)
            .body(
                    new ApiErrorResponse(
                            Instant.now(),
                            400,
                            "VALIDATION_FAILED",
                            "Vui lòng kiểm tra dữ liệu nhập.",
                            request.getRequestURI(),
                            fields));
  }

  @ExceptionHandler(ResponseStatusException.class)
  ResponseEntity<ApiErrorResponse> status(
          ResponseStatusException error, HttpServletRequest request) {
    int status = error.getStatusCode().value();
    return response(
            status,
            code(status),
            error.getReason() == null ? "Không thể thực hiện yêu cầu." : error.getReason(),
            request);
  }

  @ExceptionHandler({
          org.springframework.http.converter.HttpMessageNotReadableException.class,
          org.springframework.web.bind.MissingRequestValueException.class,
          org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class
  })
  ResponseEntity<ApiErrorResponse> malformed(Exception error, HttpServletRequest request) {
    return response(400, "INVALID_INPUT", "Định dạng dữ liệu không hợp lệ.", request);
  }

  @ExceptionHandler(org.springframework.web.HttpRequestMethodNotSupportedException.class)
  ResponseEntity<ApiErrorResponse> method(
          org.springframework.web.HttpRequestMethodNotSupportedException error,
          HttpServletRequest request) {
    var builder = ResponseEntity.status(405).contentType(MediaType.APPLICATION_JSON);
    if (error.getSupportedHttpMethods() != null)
      builder.allow(error.getSupportedHttpMethods().toArray(HttpMethod[]::new));
    return builder.body(
            ApiErrorResponse.of(
                    405, "METHOD_NOT_ALLOWED", "Phương thức không được hỗ trợ.", request.getRequestURI()));
  }

  @ExceptionHandler({
          org.springframework.web.servlet.resource.NoResourceFoundException.class,
          org.springframework.web.servlet.NoHandlerFoundException.class
  })
  ResponseEntity<ApiErrorResponse> notFound(Exception error, HttpServletRequest request) {
    return response(404, "NOT_FOUND", "Không tìm thấy đường dẫn.", request);
  }

  @ExceptionHandler(org.springframework.web.multipart.MaxUploadSizeExceededException.class)
  ResponseEntity<ApiErrorResponse> upload(Exception error, HttpServletRequest request) {
    return response(413, "UPLOAD_TOO_LARGE", "Ảnh vượt giới hạn tải lên.", request);
  }

  @ExceptionHandler(org.springframework.dao.OptimisticLockingFailureException.class)
  ResponseEntity<ApiErrorResponse> stale(Exception error, HttpServletRequest request) {
    return response(409, "STALE_DATA", "Dữ liệu đã thay đổi, vui lòng tải lại.", request);
  }

  @ExceptionHandler(org.springframework.dao.PessimisticLockingFailureException.class)
  ResponseEntity<ApiErrorResponse> busy(Exception error, HttpServletRequest request) {
    return response(
            409, "CONCURRENT_UPDATE", "Dữ liệu đang được cập nhật, vui lòng thử lại.", request);
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  ResponseEntity<ApiErrorResponse> integrity(Exception error, HttpServletRequest request) {
    return response(409, "DATA_CONFLICT", "Dữ liệu trùng hoặc vi phạm ràng buộc.", request);
  }

  @ExceptionHandler(org.springframework.security.access.AccessDeniedException.class)
  ResponseEntity<ApiErrorResponse> forbidden(Exception error, HttpServletRequest request) {
    return response(403, "FORBIDDEN", "Bạn không có quyền thực hiện thao tác.", request);
  }

  @ExceptionHandler(org.springframework.web.HttpMediaTypeNotSupportedException.class)
  ResponseEntity<ApiErrorResponse> mediaType(Exception error, HttpServletRequest request) {
    return response(415, "UNSUPPORTED_MEDIA_TYPE", "Kiểu dữ liệu không được hỗ trợ.", request);
  }

  @ExceptionHandler(org.springframework.web.HttpMediaTypeNotAcceptableException.class)
  ResponseEntity<ApiErrorResponse> notAcceptable(Exception error, HttpServletRequest request) {
    return response(406, "NOT_ACCEPTABLE", "Không trả được định dạng yêu cầu.", request);
  }

  @ExceptionHandler(Exception.class)
  ResponseEntity<ApiErrorResponse> unexpected(Exception error, HttpServletRequest request) {
    log.error("Unexpected request failure on {}", request.getRequestURI(), error);
    return response(500, "INTERNAL_ERROR", "Có lỗi hệ thống, vui lòng thử lại.", request);
  }

  // Luôn trả lỗi dạng JSON, kể cả khi client chỉ nhận image/png (tải QR); nếu không, 404/409 thành 500.
  private ResponseEntity<ApiErrorResponse> response(
          int status, String code, String message, HttpServletRequest request) {
    return ResponseEntity.status(status)
            .contentType(MediaType.APPLICATION_JSON)
            .body(ApiErrorResponse.of(status, code, message, request.getRequestURI()));
  }

  private String code(int status) {
    return switch (status) {
      case 400 -> "INVALID_INPUT";
      case 401 -> "UNAUTHENTICATED";
      case 403 -> "FORBIDDEN";
      case 404 -> "NOT_FOUND";
      case 409 -> "DATA_CONFLICT";
      default -> "REQUEST_FAILED";
    };
  }
}
