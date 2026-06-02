package com.lovefood.modules.file.service;

import cn.hutool.core.util.IdUtil;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.lovefood.common.BusinessException;
import com.lovefood.infra.config.MinioConfig;
import com.lovefood.modules.file.entity.FileInfo;
import com.lovefood.modules.file.mapper.FileInfoMapper;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.http.Method;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class FileService extends ServiceImpl<FileInfoMapper, FileInfo> {

    private final MinioClient minioClient;
    private final MinioConfig minioConfig;

    public Map<String, String> getUploadUrl(String filename, String contentType) {
        try {
            String ext = filename.contains(".") ? filename.substring(filename.lastIndexOf(".")) : "";
            String objectName = IdUtil.fastSimpleUUID() + ext;

            String url = minioClient.getPresignedObjectUrl(
                    io.minio.GetPresignedObjectUrlArgs.builder()
                            .method(Method.PUT)
                            .bucket(minioConfig.getBucket())
                            .object(objectName)
                            .expiry(10, TimeUnit.MINUTES)
                            .build());

            // Also generate the final access URL
            String accessUrl = minioConfig.getEndpoint() + "/" + minioConfig.getBucket() + "/" + objectName;

            Map<String, String> result = new HashMap<>();
            result.put("uploadUrl", url);
            result.put("objectName", objectName);
            result.put("accessUrl", accessUrl);
            return result;
        } catch (Exception e) {
            log.error("Failed to generate presigned URL", e);
            throw new BusinessException(60001, "File upload URL generation failed");
        }
    }

    public FileInfo confirmUpload(String objectName, String filename, String contentType, Long size) {
        FileInfo info = new FileInfo();
        info.setFilename(filename);
        info.setObjectName(objectName);
        info.setContentType(contentType);
        info.setSize(size);
        info.setUrl(minioConfig.getEndpoint() + "/" + minioConfig.getBucket() + "/" + objectName);
        save(info);
        return info;
    }
}