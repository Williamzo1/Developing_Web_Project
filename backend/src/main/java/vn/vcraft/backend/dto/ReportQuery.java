package vn.vcraft.backend.dto;

import jakarta.validation.constraints.Pattern;

public class ReportQuery extends PageQuery {
    @Pattern(regexp = "PENDING|HIDDEN|DISMISSED") private String status;
    @Pattern(regexp = "PRODUCT|BATCH|NEWS") private String targetType;
    public String getStatus() { return status; }
    public void setStatus(String value) { status = value; }
    public String getTargetType() { return targetType; }
    public void setTargetType(String value) { targetType = value; }
}
