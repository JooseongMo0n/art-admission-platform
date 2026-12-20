import java.io.File;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.owlike.genson.Genson;
import com.owlike.genson.GensonBuilder;

import kr.dpaper.api.client.ApiClient;
import kr.dpaper.api.client.ApiMultiPartFile;
import kr.dpaper.api.client.ApiResponse;
import kr.dpaper.api.client.ApiUtil;

/**
 * GOV24 API Node.js Wrapper
 * 커맨드라인으로 실행하여 JSON 결과를 반환
 */
public class Gov24Wrapper {

    public static void main(String[] args) {
        try {
            if (args.length < 2) {
                System.out.println("{\"success\":false,\"message\":\"Usage: java Gov24Wrapper <command> <args...>\"}");
                System.exit(1);
            }

            String command = args[0];

            if ("list".equals(command)) {
                // PIN으로 증명서 목록 조회
                if (args.length < 7) {
                    System.out.println("{\"success\":false,\"message\":\"Usage: java Gov24Wrapper list <baseUrl> <apiKey> <apiPrivateKey> <insttCode> <walletAddress> <pinNo> <name>\"}");
                    System.exit(1);
                }
                String baseUrl = args[1];
                String apiKey = args[2];
                String apiPrivateKey = args[3];
                String insttCode = args[4];
                String walletAddress = args[5];
                String pinNo = args[6];
                String name = args[7];

                String result = getCertificateListByPin(baseUrl, apiKey, apiPrivateKey, insttCode, walletAddress, pinNo, name);
                System.out.println(result);

            } else if ("download".equals(command)) {
                // 증명서 다운로드
                if (args.length < 8) {
                    System.out.println("{\"success\":false,\"message\":\"Usage: java Gov24Wrapper download <baseUrl> <apiKey> <apiPrivateKey> <insttCode> <walletAddress> <docId> <docPackageId> <presentnEcdwAdres> <outputPath>\"}");
                    System.exit(1);
                }
                String baseUrl = args[1];
                String apiKey = args[2];
                String apiPrivateKey = args[3];
                String insttCode = args[4];
                String walletAddress = args[5];
                String docId = args[6];
                String docPackageId = args[7];
                String presentnEcdwAdres = args[8];
                String outputPath = args[9];

                String result = downloadCertificate(baseUrl, apiKey, apiPrivateKey, insttCode, walletAddress, docId, docPackageId, presentnEcdwAdres, outputPath);
                System.out.println(result);

            } else {
                System.out.println("{\"success\":false,\"message\":\"Unknown command: " + command + "\"}");
                System.exit(1);
            }

        } catch (Exception e) {
            String errorJson = "{\"success\":false,\"message\":\"" + e.getMessage().replace("\"", "\\\"") + "\"}";
            System.out.println(errorJson);
            System.exit(1);
        }
    }

    private static String getCertificateListByPin(
            String baseUrl,
            String apiKey,
            String apiPrivateKey,
            String insttCode,
            String walletAddress,
            String pinNo,
            String name
    ) throws Exception {

        String apiUrl = "/api/dist/v2.0/proofs/distribution";
        String apiMethod = "GET";

        // ApiClient 생성
        ApiClient apiClient = new ApiClient(baseUrl, apiUrl, apiMethod, apiKey);
        apiClient.applyApiPrivateKey(apiPrivateKey);

        // TLS 버전 설정 (테스트 서버용)
        apiClient.setTlsVersion("TLSv1.2");

        // 요청 헤더 설정
        Map<String, Object> requestHeaderMap = new HashMap<String, Object>();
        requestHeaderMap.put("apiUtlInsttCode", insttCode);

        // 요청 파라미터 설정 (GET이지만 SDK는 Body로 처리)
        Map<String, Object> requestBodyMap = new HashMap<String, Object>();
        // pinNo 사용 시 수취 기관 지갑 주소 입력
        requestBodyMap.put("ecdwAdres", walletAddress);
        requestBodyMap.put("dbxStatsCode", "0");
        requestBodyMap.put("pinNo", pinNo);
        requestBodyMap.put("presentnNm", name);
        requestBodyMap.put("pgngNo", "1");
        requestBodyMap.put("pgngSize", "20");
        // presentnAt을 N으로 변경 (받은 문서 조회)
        requestBodyMap.put("presentnAt", "N");

        // API 호출
        ApiResponse apiResponse = apiClient.sendJsonRequest(requestHeaderMap, requestBodyMap);
        int httpStatus = apiResponse.getHttpStatusCode();

        Genson genson = new GensonBuilder().useIndentation(false).create();

        if (httpStatus == 200) {
            Map<String, Object> responseBodyMap = apiResponse.getResponseBodyMap();
            String rspnsCode = ApiUtil.nullToBlank(responseBodyMap.get("rspnsCode"));
            String rspnsMssage = ApiUtil.nullToBlank(responseBodyMap.get("rspnsMssage"));

            if (rspnsCode.equals("100")) {
                // 성공 응답
                Map<String, Object> result = new HashMap<>();
                result.put("success", true);
                result.put("data", responseBodyMap.get("distributions"));
                result.put("message", "조회 성공");
                return genson.serialize(result);
            } else {
                // API 에러
                Map<String, Object> result = new HashMap<>();
                result.put("success", false);
                result.put("data", null);
                result.put("message", rspnsMssage);
                result.put("errorCode", rspnsCode);
                return genson.serialize(result);
            }
        } else {
            // HTTP 에러
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("data", null);
            result.put("message", "HTTP Error: " + httpStatus);
            return genson.serialize(result);
        }
    }

    private static String downloadCertificate(
            String baseUrl,
            String apiKey,
            String apiPrivateKey,
            String insttCode,
            String walletAddress,
            String docId,
            String docPackageId,
            String presentnEcdwAdres,
            String outputPath
    ) throws Exception {

        String apiUrl = "/api/issue/v2.0/proof/download";
        String apiMethod = "GET";

        // ApiClient 생성
        ApiClient apiClient = new ApiClient(baseUrl, apiUrl, apiMethod, apiKey);
        apiClient.applyApiPrivateKey(apiPrivateKey);
        apiClient.setTlsVersion("TLSv1.2");

        // 요청 헤더 설정
        Map<String, Object> requestHeaderMap = new HashMap<String, Object>();
        requestHeaderMap.put("apiUtlInsttCode", insttCode);

        // 요청 파라미터 설정
        Map<String, Object> requestBodyMap = new HashMap<String, Object>();
        requestBodyMap.put("presentnEcdwAdres", presentnEcdwAdres);
        requestBodyMap.put("docId", docId);
        requestBodyMap.put("receptEcdwAdres", walletAddress);
        requestBodyMap.put("docPackageId", docPackageId);

        // API 호출 (파일 다운로드)
        ApiResponse apiResponse = apiClient.sendJsonRequest(requestHeaderMap, requestBodyMap);
        int httpStatus = apiResponse.getHttpStatusCode();

        Genson genson = new GensonBuilder().useIndentation(false).create();

        if (httpStatus == 200) {
            // 파일 응답인지 확인
            ApiMultiPartFile responseFile = apiResponse.getResponseFile();

            if (responseFile != null) {
                // 파일 저장 (디렉토리와 파일명 분리)
                File outputFile = new File(outputPath);
                String parentDir = outputFile.getParent();
                String fileName = outputFile.getName();

                File savedFile = responseFile.writeToFile(parentDir, fileName);

                Map<String, Object> result = new HashMap<>();
                result.put("success", true);
                result.put("filePath", savedFile.getAbsolutePath());
                result.put("fileSize", savedFile.length());
                result.put("message", "다운로드 성공");
                return genson.serialize(result);
            } else {
                // JSON 응답 (에러)
                Map<String, Object> responseBodyMap = apiResponse.getResponseBodyMap();
                String rspnsCode = ApiUtil.nullToBlank(responseBodyMap.get("rspnsCode"));
                String rspnsMssage = ApiUtil.nullToBlank(responseBodyMap.get("rspnsMssage"));

                Map<String, Object> result = new HashMap<>();
                result.put("success", false);
                result.put("filePath", null);
                result.put("message", rspnsMssage);
                result.put("errorCode", rspnsCode);
                return genson.serialize(result);
            }
        } else {
            // HTTP 에러
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("filePath", null);
            result.put("message", "HTTP Error: " + httpStatus);
            return genson.serialize(result);
        }
    }
}
