package com.lovefood.modules.file.controller;

import com.lovefood.common.R;
import com.lovefood.modules.file.entity.FileInfo;
import com.lovefood.modules.file.service.FileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Tag(name = "文件模块")
@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    private final FileService fileService;

    @Operation(summary = "获取上传预签名URL")
    @GetMapping("/upload-url")
    public R<Map<String, String>> getUploadUrl(
            @RequestParam String filename,
            @RequestParam(defaultValue = "image/jpeg") String contentType) {
        return R.ok(fileService.getUploadUrl(filename, contentType));
    }

    @Operation(summary = "确认上传完成")
    @PostMapping("/confirm")
    public R<FileInfo> confirmUpload(
            @RequestParam String objectName,
            @RequestParam String filename,
            @RequestParam(defaultValue = "image/jpeg") String contentType,
            @RequestParam(required = false) Long size) {
        return R.ok(fileService.confirmUpload(objectName, filename, contentType, size));
    }
}