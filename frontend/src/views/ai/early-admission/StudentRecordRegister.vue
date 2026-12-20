<template>
    <Layout>
        <!-- 수정 모드 경고 배너 -->
        <div v-if="isModifyMode && modifyStatus.hasPaidReport" class="modify-warning-banner">
            <div v-if="modifyStatus.canModify" class="warning-info">
                <span class="warning-icon-emoji">⚠️</span>
                <span>유료분석은 생활기록부·성적 통합 <strong>'수정 1회'</strong>만 가능합니다. 이후에는 무료 버전만 제공되며, 유료 리포트를 원하실 경우 이용권을 추가 결제해야 합니다. 입력 내용은 신중히 확인해 주세요.</span>
            </div>
            <div v-else class="warning-error">
                <span class="warning-icon-emoji">🚫</span>
                <span>수정 횟수를 모두 사용했습니다. 이후 분석은 <strong>무료 버전</strong>만 제공됩니다. 유료 리포트를 원하시면 이용권을 추가 결제해주세요.</span>
            </div>
        </div>

        <div class="warning-box">
          <div class="warning-icon">
            <img :src="alertCircleIcon" alt="alert" />
          </div>
          <div class="warning-text">
            생기부/성적 입력사항이 많으니 [정부24 성적불러오기] 또는 태블릿, 컴퓨터 입력을 권장 드립니다.
          </div>
        </div>

        <!-- Action Buttons (Desktop only) -->
        <div class="action-buttons">
            <Button
                :padding="'13px 18px 13px 16px'"
                :fontSize="20"
                :fontWeight="600"
                backgroundColor="#1144FF"
                textColor="#FFFFFF"
                borderRadius="8px"
                iconPosition="left"
                iconType="chevron"
                iconColor="white"
                @click="handleUpload"
            >
                업로드하기
            </Button>
            <Button
                v-if="!isEditing"
                :padding="'13px 18px 13px 16px'"
                :fontSize="20"
                :fontWeight="600"
                backgroundColor="#FFFFFF"
                textColor="#1E1E1E"
                borderColor="#C2C2C2"
                borderStyle="solid"
                borderWidth="1px"
                borderRadius="8px"
                iconPosition="left"
                iconType="chevron"
                iconColor="blue"
                @click="handleEdit"
            >
                수정하기
            </Button>
            <Button
                v-else
                :padding="'13px 18px 13px 16px'"
                :fontSize="20"
                :fontWeight="600"
                backgroundColor="#1144FF"
                textColor="#FFFFFF"
                borderColor="#1144FF"
                borderStyle="solid"
                borderWidth="1px"
                borderRadius="8px"
                @click="finishEdit"
            >
                수정 완료
            </Button>
        </div>

        <div class="content-sections">
                <!-- 출결상황 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('attendance')">
                        <h3 class="accordion-title">출결상황</h3>
                        <img 
                            src="@/assets/icons/icon-arrow-up.svg" 
                            alt="toggle" 
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.attendance }"
                        />
                    </div>
                    
                    <div v-show="openSections.attendance" class="accordion-content">
                        <!-- 출결 테이블 (PC용) -->
                        <div class="attendance-table attendance-pc">
                            <!-- 테이블 헤더 -->
                            <div class="table-header-row">
                                <div class="table-header-cell" style="width: 101px;">학년</div>
                                <div class="table-header-cell" style="width: 160px;">수업일수</div>
                                <div class="table-header-group">
                                    <div class="table-header-cell-main">결석일수</div>
                                    <div class="table-header-subrow">
                                        <div class="table-header-subcell">질병</div>
                                        <div class="table-header-subcell">미인정</div>
                                        <div class="table-header-subcell">기타</div>
                                    </div>
                                </div>
                                <div class="table-header-group">
                                    <div class="table-header-cell-main">지각</div>
                                    <div class="table-header-subrow">
                                        <div class="table-header-subcell">질병</div>
                                        <div class="table-header-subcell">미인정</div>
                                        <div class="table-header-subcell">기타</div>
                                    </div>
                                </div>
                                <div class="table-header-group">
                                    <div class="table-header-cell-main">조퇴</div>
                                    <div class="table-header-subrow">
                                        <div class="table-header-subcell">질병</div>
                                        <div class="table-header-subcell">미인정</div>
                                        <div class="table-header-subcell">기타</div>
                                    </div>
                                </div>
                                <div class="table-header-group">
                                    <div class="table-header-cell-main">결과</div>
                                    <div class="table-header-subrow">
                                        <div class="table-header-subcell">질병</div>
                                        <div class="table-header-subcell">미인정</div>
                                        <div class="table-header-subcell">기타</div>
                                    </div>
                                </div>
                                <div class="table-header-cell" style="width: 200px;">특기사항</div>
                            </div>

                            <!-- 테이블 데이터 행 -->
                            <div v-for="(att, idx) in attendanceData" :key="idx" class="table-data-row">
                                <div class="table-input-cell" style="width: 101px;">
                                    <select class="table-select" :disabled="!isEditing" v-model="att.grade">
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                        <option :value="3">3</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="width: 160px;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="수업일수" v-model="att.classDays" />
                                </div>
                                <div class="table-input-group">
                                    <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="att.absenceSick" />
                                    <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="att.absenceUnauthorized" />
                                    <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="att.absenceOther" />
                                </div>
                                <div class="table-input-group">
                                    <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="att.lateSick" />
                                    <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="att.lateUnauthorized" />
                                    <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="att.lateOther" />
                                </div>
                                <div class="table-input-group">
                                    <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="att.earlyLeaveSick" />
                                    <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="att.earlyLeaveUnauthorized" />
                                    <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="att.earlyLeaveOther" />
                                </div>
                                <div class="table-input-group">
                                    <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="att.resultSick" />
                                    <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="att.resultUnauthorized" />
                                    <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="att.resultOther" />
                                </div>
                                <div class="table-input-cell" style="width: 200px;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="att.note" />
                                </div>
                            </div>
                        </div>

                        <!-- 출결 폼 (모바일용) -->
                        <div class="attendance-form-mobile">
                            <!-- 학년 -->
                            <div class="form-row">
                                <div class="form-label">학년</div>
                                <div class="form-input-wrapper-select">
                                    <select class="form-select-mobile">
                                        <option>1</option>
                                        <option>2</option>
                                        <option>3</option>
                                    </select>
                                </div>
                            </div>

                            <!-- 수업일수 -->
                            <div class="form-row">
                                <div class="form-label">수업일수</div>
                                <div class="form-input-wrapper-fixed">
                                    <input type="text" class="form-input-mobile" placeholder="수업일수" />
                                </div>
                            </div>

                            <!-- 결석일수 제목 -->
                            <div class="form-section-title">결석일수</div>

                            <!-- 질병 -->
                            <div class="form-row">
                                <div class="form-label">질병</div>
                                <div class="form-input-wrapper-small">
                                    <input type="number" class="form-input-mobile" value="0" />
                                </div>
                            </div>

                            <!-- 미인정 -->
                            <div class="form-row">
                                <div class="form-label">미인정</div>
                                <div class="form-input-wrapper-small">
                                    <input type="number" class="form-input-mobile" value="0" />
                                </div>
                            </div>

                            <!-- 기타 -->
                            <div class="form-row">
                                <div class="form-label">기타</div>
                                <div class="form-input-wrapper-small">
                                    <input type="number" class="form-input-mobile" value="0" />
                                </div>
                            </div>

                            <!-- 지각 제목 -->
                            <div class="form-section-title">지각</div>

                            <!-- 질병 -->
                            <div class="form-row">
                                <div class="form-label">질병</div>
                                <div class="form-input-wrapper-small">
                                    <input type="number" class="form-input-mobile" value="0" />
                                </div>
                            </div>

                            <!-- 미인정 -->
                            <div class="form-row">
                                <div class="form-label">미인정</div>
                                <div class="form-input-wrapper-small">
                                    <input type="number" class="form-input-mobile" value="0" />
                                </div>
                            </div>

                            <!-- 기타 -->
                            <div class="form-row">
                                <div class="form-label">기타</div>
                                <div class="form-input-wrapper-small">
                                    <input type="number" class="form-input-mobile" value="0" />
                                </div>
                            </div>

                            <!-- 조퇴 제목 -->
                            <div class="form-section-title">조퇴</div>

                            <!-- 질병 -->
                            <div class="form-row">
                                <div class="form-label">질병</div>
                                <div class="form-input-wrapper-small">
                                    <input type="number" class="form-input-mobile" value="0" />
                                </div>
                            </div>

                            <!-- 미인정 -->
                            <div class="form-row">
                                <div class="form-label">미인정</div>
                                <div class="form-input-wrapper-small">
                                    <input type="number" class="form-input-mobile" value="0" />
                                </div>
                            </div>

                            <!-- 기타 -->
                            <div class="form-row">
                                <div class="form-label">기타</div>
                                <div class="form-input-wrapper-small">
                                    <input type="number" class="form-input-mobile" value="0" />
                                </div>
                            </div>

                            <!-- 결과 제목 -->
                            <div class="form-section-title">결과</div>

                            <!-- 질병 -->
                            <div class="form-row">
                                <div class="form-label">질병</div>
                                <div class="form-input-wrapper-small">
                                    <input type="number" class="form-input-mobile" value="0" />
                                </div>
                            </div>

                            <!-- 미인정 -->
                            <div class="form-row">
                                <div class="form-label">미인정</div>
                                <div class="form-input-wrapper-small">
                                    <input type="number" class="form-input-mobile" value="0" />
                                </div>
                            </div>

                            <!-- 기타 -->
                            <div class="form-row">
                                <div class="form-label">기타</div>
                                <div class="form-input-wrapper-small">
                                    <input type="number" class="form-input-mobile" value="0" />
                                </div>
                            </div>

                            <!-- 특기사항 -->
                            <div class="form-row">
                                <div class="form-label">특기사항</div>
                                <div class="form-input-wrapper-wide">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 자격증 및 진로활동 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('certificateCareer')">
                        <h3 class="accordion-title">자격증 및 인증 취득사항</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.certificateCareer }"
                        />
                    </div>
                    
                    <div v-show="openSections.certificateCareer" class="accordion-content">
                        <!-- 자격증 테이블 (PC용) -->
                        <div class="certificate-table certificate-pc">
                            <!-- 테이블 헤더 -->
                            <div class="simple-table-header">
                                <div class="simple-table-cell" style="width: 100px;">구분</div>
                                <div class="simple-table-cell" style="flex: 1;">명칭 또는 종류</div>
                                <div class="simple-table-cell" style="flex: 1;">번호 또는 내용</div>
                                <div class="simple-table-cell" style="width: 150px;">취득년월일</div>
                                <div class="simple-table-cell" style="flex: 1;">발급기관</div>
                            </div>

                            <!-- 테이블 데이터 행 -->
                            <div v-for="(cert, idx) in certificateData" :key="idx" class="simple-table-row">
                                <div class="table-input-cell" style="width: 100px;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="cert.category" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="cert.name" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="cert.number" />
                                </div>
                                <div class="table-input-cell" style="width: 150px;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="YYYY. MM. DD" v-model="cert.date" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="cert.issuer" />
                                </div>
                            </div>
                        </div>

                        <!-- 자격증 폼 (모바일용) -->
                        <div class="certificate-form-mobile">
                            <!-- 구분 -->
                            <div class="form-row">
                                <div class="form-label-cert">구분</div>
                                <div class="form-input-wrapper-cert">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 명칭 또는 종류 -->
                            <div class="form-row">
                                <div class="form-label-cert">명칭 또는 종류</div>
                                <div class="form-input-wrapper-cert">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 번호 또는 내용 -->
                            <div class="form-row">
                                <div class="form-label-cert">번호 또는 내용</div>
                                <div class="form-input-wrapper-cert">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 취득년월일 -->
                            <div class="form-row">
                                <div class="form-label-cert">취득년월일</div>
                                <div class="form-input-wrapper-cert">
                                    <input type="text" class="form-input-mobile" placeholder="YYYY. MM. DD" />
                                </div>
                            </div>

                            <!-- 발급기관 -->
                            <div class="form-row">
                                <div class="form-label-cert">발급기관</div>
                                <div class="form-input-wrapper-cert">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 수상경력 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('awards')">
                        <h3 class="accordion-title">수상경력</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.awards }"
                        />
                    </div>

                    <div v-show="openSections.awards" class="accordion-content">
                        <!-- 수상경력 테이블 (PC용) -->
                        <div class="certificate-table certificate-pc">
                            <!-- 테이블 헤더 -->
                            <div class="simple-table-header">
                                <div class="simple-table-cell" style="width: 80px;">학년</div>
                                <div class="simple-table-cell" style="width: 80px;">학기</div>
                                <div class="simple-table-cell" style="flex: 1;">수상명</div>
                                <div class="simple-table-cell" style="width: 100px;">등급(위)</div>
                                <div class="simple-table-cell" style="width: 130px;">수상연월일</div>
                                <div class="simple-table-cell" style="width: 150px;">수여기관</div>
                                <div class="simple-table-cell" style="width: 120px;">참가대상</div>
                            </div>

                            <!-- 테이블 데이터 행 -->
                            <div v-for="(award, idx) in awardData" :key="idx" class="simple-table-row">
                                <div class="table-input-cell" style="width: 80px;">
                                    <select class="table-select" :disabled="!isEditing" v-model="award.학년">
                                        <option :value="null">선택</option>
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                        <option :value="3">3</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="width: 80px;">
                                    <select class="table-select" :disabled="!isEditing" v-model="award.학기">
                                        <option :value="null">선택</option>
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="수상명 입력" v-model="award.수상명" />
                                </div>
                                <div class="table-input-cell" style="width: 100px;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="등급" v-model="award.등급" />
                                </div>
                                <div class="table-input-cell" style="width: 130px;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="YYYY.MM.DD" v-model="award.수상연월일" />
                                </div>
                                <div class="table-input-cell" style="width: 150px;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="수여기관" v-model="award.수여기관" />
                                </div>
                                <div class="table-input-cell" style="width: 120px;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="참가대상" v-model="award.참가대상" />
                                </div>
                            </div>
                        </div>

                        <!-- 행 추가 버튼 -->
                        <div class="add-row-button-wrapper">
                            <button type="button" class="add-row-button" :disabled="!isEditing" @click="addAwardRow">+ 행 추가</button>
                        </div>
                    </div>
                </div>

                <!-- 독서활동상황 Section (데이터 있을 때만 표시 - 2024 대입부터 미반영) -->
                <div v-if="hasReadingData" class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('readingRecords')">
                        <h3 class="accordion-title">독서활동상황</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.readingRecords }"
                        />
                    </div>

                    <div v-show="openSections.readingRecords" class="accordion-content">
                        <!-- 독서활동 테이블 (PC용) -->
                        <div class="certificate-table certificate-pc">
                            <!-- 테이블 헤더 -->
                            <div class="simple-table-header">
                                <div class="simple-table-cell" style="width: 80px;">학년</div>
                                <div class="simple-table-cell" style="flex: 1;">도서명</div>
                                <div class="simple-table-cell" style="width: 200px;">저자</div>
                            </div>

                            <!-- 테이블 데이터 행 -->
                            <div v-for="(reading, idx) in readingData" :key="idx" class="simple-table-row">
                                <div class="table-input-cell" style="width: 80px;">
                                    <select class="table-select" :disabled="!isEditing" v-model="reading.year">
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                        <option :value="3">3</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="도서명 입력" v-model="reading.bookTitle" />
                                </div>
                                <div class="table-input-cell" style="width: 200px;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="저자 입력" v-model="reading.author" />
                                </div>
                            </div>
                        </div>

                        <!-- 행 추가 버튼 -->
                        <div class="add-row-button-wrapper">
                            <button type="button" class="add-row-button" :disabled="!isEditing" @click="addReadingRow">+ 행 추가</button>
                        </div>
                    </div>
                </div>

                <!-- 창의적 체험 활동 상황 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('creativeActivity')">
                        <h3 class="accordion-title">창의적 체험 활동 상황</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.creativeActivity }"
                        />
                    </div>
                    
                    <div v-show="openSections.creativeActivity" class="accordion-content">
                        <!-- 창의적체험활동 테이블 (PC용) -->
                        <div class="creative-activity-table creative-activity-pc">
                            <!-- 테이블 헤더 -->
                            <div class="table-header-row-creative">
                                <div class="table-header-cell" style="width: 101px;">학년</div>
                                <div class="table-header-cell" style="width: 160px;">영역</div>
                                <div class="table-header-cell" style="width: 160px;">시간</div>
                                <div class="table-header-cell" style="flex: 1;">특기사항</div>
                            </div>

                            <!-- 테이블 데이터 행 -->
                            <div v-for="(activity, idx) in creativeActivityData" :key="idx" class="creative-activity-data-row">
                                <div class="activity-grade-cell">
                                    <select class="table-select" :disabled="!isEditing" v-model="activity.grade">
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                        <option :value="3">3</option>
                                    </select>
                                </div>

                                <div class="activity-content">
                                    <!-- 자율활동 -->
                                    <div class="activity-row">
                                        <div class="activity-type">자율활동</div>
                                        <div class="activity-time">
                                            <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="activity.autonomous.time" />
                                        </div>
                                        <div class="activity-detail">
                                            <textarea class="table-textarea" :disabled="!isEditing" placeholder="입력" v-model="activity.autonomous.detail"></textarea>
                                        </div>
                                    </div>

                                    <!-- 동아리활동 -->
                                    <div class="activity-row">
                                        <div class="activity-type">동아리활동</div>
                                        <div class="activity-time">
                                            <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="activity.club.time" />
                                        </div>
                                        <div class="activity-detail">
                                            <div class="activity-detail-group">
                                                <textarea class="table-textarea" :disabled="!isEditing" placeholder="입력" v-model="activity.club.detail"></textarea>
                                                <input type="text" class="table-input" :disabled="!isEditing"
                                                    placeholder="재학생만 입력 - 자율동아리, 스포츠클럽 등 입력 혹은 공란" v-model="activity.club.extra" />
                                            </div>
                                        </div>
                                    </div>

                                    <!-- 진로활동 -->
                                    <div class="activity-row">
                                        <div class="activity-type">진로활동</div>
                                        <div class="activity-time">
                                            <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="activity.career.time" />
                                        </div>
                                        <div class="activity-detail">
                                            <div class="activity-detail-group">
                                                <textarea class="table-textarea" :disabled="!isEditing" placeholder="입력" v-model="activity.career.detail"></textarea>
                                                <input type="text" class="table-input" :disabled="!isEditing" placeholder="재학생만 입력 - 희망 분야 입력" v-model="activity.career.hope" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 창의적 체험활동 폼 (모바일용) -->
                        <div class="creative-activity-form-mobile">
                            <!-- 구분 -->
                            <div class="form-row">
                                <div class="form-label-creative">구분</div>
                                <div class="form-input-wrapper-creative">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 자율활동 -->
                            <div class="form-row">
                                <div class="form-label-creative">자율활동</div>
                                <div class="form-input-wrapper-creative">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 특기사항 (자율활동) -->
                            <div class="form-row">
                                <div class="form-label-creative">특기사항</div>
                                <div class="form-input-wrapper-creative">
                                    <textarea class="form-textarea-mobile" placeholder="입력"></textarea>
                                </div>
                            </div>

                            <!-- 동아리활동 -->
                            <div class="form-row">
                                <div class="form-label-creative">동아리활동</div>
                                <div class="form-input-wrapper-creative">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 특기사항 (동아리활동) -->
                            <div class="form-row">
                                <div class="form-label-creative">특기사항</div>
                                <div class="form-input-wrapper-creative">
                                    <textarea class="form-textarea-mobile" placeholder="입력"></textarea>
                                </div>
                            </div>

                            <!-- 진로활동 -->
                            <div class="form-row">
                                <div class="form-label-creative">진로활동</div>
                                <div class="form-input-wrapper-creative">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 특기사항 (진로활동) -->
                            <div class="form-row">
                                <div class="form-label-creative">특기사항</div>
                                <div class="form-input-wrapper-creative">
                                    <textarea class="form-textarea-mobile" placeholder="입력"></textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                <!-- 봉사활동 실적 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('volunteer')">
                        <h3 class="accordion-title">봉사활동 실적</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.volunteer }"
                        />
                    </div>

                    <div v-show="openSections.volunteer" class="accordion-content">
                        <!-- 봉사활동 테이블 (PC용) -->
                        <div class="volunteer-table volunteer-pc">
                            <!-- 테이블 헤더 -->
                            <div class="volunteer-header-row">
                                <div class="table-header-cell" style="width: 101px;">학년</div>
                                <div class="table-header-cell" style="width: 200px;">일자 또는 기간</div>
                                <div class="table-header-cell" style="flex: 1;">장소 또는 주관기관명</div>
                                <div class="table-header-cell" style="flex: 1;">활동 내용</div>
                                <div class="table-header-cell" style="width: 120px;">시간</div>
                            </div>

                            <!-- 테이블 데이터 행 -->
                            <div v-for="(vol, idx) in volunteerData" :key="idx" class="volunteer-data-row">
                                <div class="table-input-cell" style="width: 101px;">
                                    <select class="table-select" :disabled="!isEditing" v-model="vol.grade">
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                        <option :value="3">3</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="width: 200px;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="YYYY. MM. DD" v-model="vol.dateOrPeriod" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="vol.place" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="vol.content" />
                                </div>
                                <div class="table-input-cell" style="width: 120px;">
                                    <input type="number" class="table-input" :disabled="!isEditing" placeholder="0" v-model.number="vol.hours" />
                                </div>
                            </div>
                        </div>

                        <!-- 봉사활동 폼 (모바일용) -->
                        <div class="volunteer-form-mobile">
                            <!-- 학년 -->
                            <div class="form-row">
                                <div class="form-label-volunteer">학년</div>
                                <div class="form-input-wrapper-select">
                                    <select class="form-select-mobile">
                                        <option>1</option>
                                        <option>2</option>
                                        <option>3</option>
                                    </select>
                                </div>
                            </div>

                            <!-- 일자 또는 기간 -->
                            <div class="form-row">
                                <div class="form-label-volunteer">일자 또는 기간</div>
                                <div class="form-input-wrapper-select">
                                    <input type="text" class="form-input-mobile" placeholder="YYYY. MM. DD" />
                                </div>
                            </div>

                            <!-- 장소 또는 주관기관명 -->
                            <div class="form-row-full">
                                <div class="form-label-volunteer">장소 또는 주관기관명</div>
                                <div class="form-input-wrapper-volunteer-full">
                                    <textarea class="form-textarea-volunteer" placeholder="입력"></textarea>
                                </div>
                            </div>

                            <!-- 활동 내용 -->
                            <div class="form-row-full">
                                <div class="form-label-volunteer">활동 내용</div>
                                <div class="form-input-wrapper-volunteer-full">
                                    <textarea class="form-textarea-volunteer" placeholder="입력"></textarea>
                                </div>
                            </div>

                            <!-- 시간 -->
                            <div class="form-row">
                                <div class="form-label-volunteer">시간</div>
                                <div class="form-input-wrapper-select">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 1학년 일반선택과목 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('generalElective')">
                        <h3 class="accordion-title">1학년 일반선택과목</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.generalElective }"
                        />
                    </div>

                    <div v-show="openSections.generalElective" class="accordion-content">
                        <div class="subject-table-wrapper general-elective-pc">
                            <!-- 과목 성적 테이블 -->
                            <div class="subject-grade-table">
                                <!-- 테이블 헤더 -->
                                <div class="subject-header-row">
                                    <div class="subject-header-cell required" style="width: 119px;">학기*</div>
                                    <div class="subject-header-cell required" style="width: 148px;">교과*</div>
                                    <div class="subject-header-cell required" style="width: 148px;">과목*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">단위수*</div>
                                    <div class="subject-header-cell" style="flex: 1;">원점수</div>
                                    <div class="subject-header-cell" style="flex: 1;">과목평균</div>
                                    <div class="subject-header-cell" style="flex: 1;">표준편차</div>
                                    <div class="subject-header-cell required" style="flex: 1;">성취도*</div>
                                    <div class="subject-header-cell" style="flex: 1;">수강자수</div>
                                    <div class="subject-header-cell required" style="flex: 1;">석차등급*</div>
                                </div>

                                <!-- 테이블 데이터 행 -->
                                <div v-for="(grade, idx) in generalElectiveGrades" :key="idx" class="subject-data-row">
                                    <div class="table-input-cell" style="width: 120px;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.semester">
                                            <option :value="1">1</option>
                                            <option :value="2">2</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="width: 148px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" v-model="grade.subject" />
                                    </div>
                                    <div class="table-input-cell" style="width: 148px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.subjectName" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.unit" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.rawScore" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.avgScore" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.stdDev" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.achievement">
                                            <option>선택</option>
                                            <option>A</option>
                                            <option>B</option>
                                            <option>C</option>
                                            <option>D</option>
                                            <option>E</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.numStudents" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.rank" />
                                    </div>
                                </div>

                                <!-- 이수단위합계 행 -->
                                <div class="subject-sum-row">
                                    <div class="sum-label" style="width: 267px;">이수단위합계</div>
                                    <div class="sum-value" style="flex: 1;">{{ generalElectiveGrades.reduce((sum, g) => sum + (parseInt(g.unit) || 0), 0) }}</div>
                                </div>
                            </div>

                            <!-- 세부능력 및 특기사항 테이블 -->
                            <div class="subject-detail-table">
                                <div class="detail-header-row">
                                    <div class="detail-header-cell" style="width: 267px;">과목</div>
                                    <div class="detail-header-cell">세부능력 및 특기사항</div>
                                </div>
                                <div v-for="(detail, idx) in generalElectiveDetails" :key="idx" class="detail-data-row">
                                    <div class="table-input-cell" style="width: 267px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="detail.subject" />
                                    </div>
                                    <div class="table-input-cell">
                                        <textarea class="table-textarea" :disabled="!isEditing" placeholder="입력" v-model="detail.detail"></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 일반선택과목 폼 (모바일용) -->
                        <div class="general-elective-form-mobile">
                            <!-- 학기 -->
                            <div class="form-row">
                                <div class="form-label-subject">학기 <span class="required-mark">*</span></div>
                                <div class="form-input-wrapper-subject-select">
                                    <select class="form-select-mobile">
                                        <option>1</option>
                                        <option>2</option>
                                    </select>
                                </div>
                            </div>

                            <!-- 교과 -->
                            <div class="form-row">
                                <div class="form-label-subject">교과 <span class="required-mark">*</span></div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" value="교과" />
                                </div>
                            </div>

                            <!-- 과목 -->
                            <div class="form-row">
                                <div class="form-label-subject">과목 <span class="required-mark">*</span></div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 단위수 -->
                            <div class="form-row">
                                <div class="form-label-subject">단위수 <span class="required-mark">*</span></div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 원점수 -->
                            <div class="form-row">
                                <div class="form-label-subject">원점수</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 과목평균 -->
                            <div class="form-row">
                                <div class="form-label-subject">과목평균</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 표준편차 -->
                            <div class="form-row">
                                <div class="form-label-subject">표준편차</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 성취도 -->
                            <div class="form-row">
                                <div class="form-label-subject">성취도 <span class="required-mark">*</span></div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 수강자수 -->
                            <div class="form-row">
                                <div class="form-label-subject">수강자수</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 석차등급 -->
                            <div class="form-row">
                                <div class="form-label-subject">석차등급</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 과목 -->
                            <div class="form-row">
                                <div class="form-label-subject">과목</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 세부능력 및 특기사항 -->
                            <div class="form-detail-row">
                                <div class="form-detail-label">세부능력 및 특기사항</div>
                                <div class="form-detail-input-wrapper">
                                    <textarea class="form-textarea-subject" placeholder="입력"></textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 1학년 진로선택과목 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('careerElective')">
                        <h3 class="accordion-title">1학년 진로선택과목</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.careerElective }"
                        />
                    </div>

                    <div v-show="openSections.careerElective" class="accordion-content">
                        <div class="subject-table-wrapper career-elective-pc">
                            <!-- 과목 성적 테이블 -->
                            <div class="subject-grade-table">
                                <!-- 테이블 헤더 -->
                                <div class="subject-header-row">
                                    <div class="subject-header-cell required" style="width: 120px;">학기*</div>
                                    <div class="subject-header-cell required" style="width: 148px;">교과*</div>
                                    <div class="subject-header-cell required" style="width: 148px;">과목*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">단위수*</div>
                                    <div class="subject-header-cell" style="flex: 1;">원점수</div>
                                    <div class="subject-header-cell" style="flex: 1;">과목평균</div>
                                    <div class="subject-header-cell required" style="flex: 1;">성취도*</div>
                                    <div class="subject-header-cell" style="flex: 1;">수강자수</div>
                                    <div class="achievement-distribution-header" style="width: 240px;">
                                        <div class="achievement-distribution-title">성취도별 분포비율</div>
                                        <div class="achievement-distribution-subheader">
                                            <div class="subject-header-cell" style="width: 80px;">A</div>
                                            <div class="subject-header-cell" style="width: 80px;">B</div>
                                            <div class="subject-header-cell" style="width: 80px;">C</div>
                                        </div>
                                    </div>
                                </div>

                                <!-- 테이블 데이터 행 -->
                                <div v-for="(grade, idx) in careerElectiveGrades" :key="idx" class="subject-data-row">
                                    <div class="table-input-cell" style="width: 120px;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.semester">
                                            <option :value="1">1</option>
                                            <option :value="2">2</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="width: 148px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" v-model="grade.subject" />
                                    </div>
                                    <div class="table-input-cell" style="width: 148px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.subjectName" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.unit" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.rawScore" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.avgScore" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.achievement">
                                            <option>선택</option>
                                            <option>A</option>
                                            <option>B</option>
                                            <option>C</option>
                                            <option>D</option>
                                            <option>E</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.numStudents" />
                                    </div>
                                    <div class="table-input-cell" style="width: 80px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" v-model="grade.ratioA" />
                                    </div>
                                    <div class="table-input-cell" style="width: 80px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" v-model="grade.ratioB" />
                                    </div>
                                    <div class="table-input-cell" style="width: 80px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" v-model="grade.ratioC" />
                                    </div>
                                </div>

                                <!-- 이수단위합계 행 -->
                                <div class="subject-sum-row">
                                    <div class="sum-label" style="width: 267px;">이수단위합계</div>
                                    <div class="sum-value" style="flex: 1;">{{ careerElectiveGrades.reduce((sum, g) => sum + (parseInt(g.unit) || 0), 0) }}</div>
                                </div>
                            </div>

                            <!-- 세부능력 및 특기사항 테이블 -->
                            <div class="subject-detail-table">
                                <div class="detail-header-row">
                                    <div class="detail-header-cell" style="width: 176px;">과목</div>
                                    <div class="detail-header-cell">세부능력 및 특기사항</div>
                                </div>
                                <div v-for="(detail, idx) in careerElectiveDetails" :key="idx" class="detail-data-row">
                                    <div class="table-input-cell" style="width: 176px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="detail.subject" />
                                    </div>
                                    <div class="table-input-cell">
                                        <textarea class="table-textarea" :disabled="!isEditing" placeholder="입력" v-model="detail.detail"></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 진로선택과목 폼 (모바일용) -->
                        <div class="career-elective-form-mobile">
                            <!-- 학기 -->
                            <div class="form-row">
                                <div class="form-label-subject">학기 <span class="required-mark">*</span></div>
                                <div class="form-input-wrapper-subject-select">
                                    <select class="form-select-mobile">
                                        <option>1</option>
                                        <option>2</option>
                                    </select>
                                </div>
                            </div>

                            <!-- 교과 -->
                            <div class="form-row">
                                <div class="form-label-subject">교과 <span class="required-mark">*</span></div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" value="교과" />
                                </div>
                            </div>

                            <!-- 과목 -->
                            <div class="form-row">
                                <div class="form-label-subject">과목 <span class="required-mark">*</span></div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 단위수 -->
                            <div class="form-row">
                                <div class="form-label-subject">단위수 <span class="required-mark">*</span></div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 원점수 -->
                            <div class="form-row">
                                <div class="form-label-subject">원점수</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 과목평균 -->
                            <div class="form-row">
                                <div class="form-label-subject">과목평균</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 표준편차 -->
                            <div class="form-row">
                                <div class="form-label-subject">표준편차</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 성취도 -->
                            <div class="form-row">
                                <div class="form-label-subject">성취도 <span class="required-mark">*</span></div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 수강자수 -->
                            <div class="form-row">
                                <div class="form-label-subject">수강자수</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 석차등급 -->
                            <div class="form-row">
                                <div class="form-label-subject">석차등급</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 성취도별 분포비율 타이틀 -->
                            <div class="form-row">
                                <div class="form-label-subject-full">성취도별 분포비율</div>
                            </div>

                            <!-- A -->
                            <div class="form-row">
                                <div class="form-label-subject">A</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- B -->
                            <div class="form-row">
                                <div class="form-label-subject">B</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- C -->
                            <div class="form-row">
                                <div class="form-label-subject">C</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 이수단위합계 -->
                            <div class="form-row">
                                <div class="form-label-subject">이수단위합계</div>
                                <div class="form-value-wrapper">
                                    <span class="form-value">0</span>
                                </div>
                            </div>

                            <!-- 과목 -->
                            <div class="form-row">
                                <div class="form-label-subject">과목</div>
                                <div class="form-input-wrapper-subject">
                                    <input type="text" class="form-input-mobile" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 세부능력 및 특기사항 -->
                            <div class="form-detail-row">
                                <div class="form-detail-label">세부능력 및 특기사항</div>
                                <div class="form-detail-input-wrapper">
                                    <textarea class="form-textarea-subject" placeholder="입력"></textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 1학년 체육ㆍ예술 과목 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('peArts')">
                        <h3 class="accordion-title">1학년 체육ㆍ예술 과목</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.peArts }"
                        />
                    </div>

                    <div v-show="openSections.peArts" class="accordion-content">
                        <div class="subject-table-wrapper pe-arts-pc">
                            <!-- 과목 성적 테이블 -->
                            <div class="subject-grade-table">
                                <!-- 테이블 헤더 -->
                                <div class="subject-header-row">
                                    <div class="subject-header-cell required" style="width: 120px;">학기*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">교과*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">과목*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">단위수*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">성취도*</div>
                                </div>

                                <!-- 테이블 데이터 행 -->
                                <div v-for="(grade, idx) in peArtsGrades" :key="idx" class="subject-data-row">
                                    <div class="table-input-cell" style="width: 120px;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.semester">
                                            <option :value="1">1</option>
                                            <option :value="2">2</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" v-model="grade.subject" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.subjectName" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.unit" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.achievement">
                                            <option>선택</option>
                                            <option>A</option>
                                            <option>B</option>
                                            <option>C</option>
                                            <option>D</option>
                                            <option>E</option>
                                        </select>
                                    </div>
                                </div>

                                <!-- 이수단위합계 행 -->
                                <div class="subject-sum-row">
                                    <div class="sum-label" style="width: 297px;">이수단위합계</div>
                                    <div class="sum-value" style="flex: 1;">{{ peArtsGrades.reduce((sum, g) => sum + (parseInt(g.unit) || 0), 0) }}</div>
                                </div>
                            </div>

                            <!-- 세부능력 및 특기사항 테이블 -->
                            <div class="subject-detail-table">
                                <div class="detail-header-row">
                                    <div class="detail-header-cell" style="width: 176px;">과목</div>
                                    <div class="detail-header-cell">세부능력 및 특기사항</div>
                                </div>
                                <div v-for="(detail, idx) in peArtsDetails" :key="idx" class="detail-data-row">
                                    <div class="table-input-cell" style="width: 176px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="detail.subject" />
                                    </div>
                                    <div class="table-input-cell">
                                        <textarea class="table-textarea" :disabled="!isEditing" placeholder="입력" v-model="detail.detail"></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 2학년 일반선택과목 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('generalElective2')">
                        <h3 class="accordion-title">2학년 일반선택과목</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.generalElective2 }"
                        />
                    </div>

                    <div v-show="openSections.generalElective2" class="accordion-content">
                        <div class="subject-table-wrapper">
                            <div class="subject-grade-table">
                                <div class="subject-header-row">
                                    <div class="subject-header-cell required" style="width: 119px;">학기*</div>
                                    <div class="subject-header-cell required" style="width: 148px;">교과*</div>
                                    <div class="subject-header-cell required" style="width: 148px;">과목*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">단위수*</div>
                                    <div class="subject-header-cell" style="flex: 1;">원점수</div>
                                    <div class="subject-header-cell" style="flex: 1;">과목평균</div>
                                    <div class="subject-header-cell" style="flex: 1;">표준편차</div>
                                    <div class="subject-header-cell required" style="flex: 1;">성취도*</div>
                                    <div class="subject-header-cell" style="flex: 1;">수강자수</div>
                                    <div class="subject-header-cell required" style="flex: 1;">석차등급*</div>
                                </div>
                                <div v-for="(grade, idx) in generalElectiveGrades2" :key="idx" class="subject-data-row">
                                    <div class="table-input-cell" style="width: 120px;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.semester">
                                            <option :value="1">1</option>
                                            <option :value="2">2</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="width: 148px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" v-model="grade.subject" />
                                    </div>
                                    <div class="table-input-cell" style="width: 148px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.subjectName" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.unit" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.rawScore" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.avgScore" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.stdDev" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.achievement">
                                            <option>선택</option>
                                            <option>A</option>
                                            <option>B</option>
                                            <option>C</option>
                                            <option>D</option>
                                            <option>E</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.numStudents" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.rank" />
                                    </div>
                                </div>
                                <div class="subject-sum-row">
                                    <div class="sum-label" style="width: 267px;">이수단위합계</div>
                                    <div class="sum-value" style="flex: 1;">{{ generalElectiveGrades2.reduce((sum, g) => sum + (parseInt(g.unit) || 0), 0) }}</div>
                                </div>
                            </div>
                            <div class="subject-detail-table">
                                <div class="detail-header-row">
                                    <div class="detail-header-cell" style="width: 267px;">과목</div>
                                    <div class="detail-header-cell">세부능력 및 특기사항</div>
                                </div>
                                <div v-for="(detail, idx) in generalElectiveDetails2" :key="idx" class="detail-data-row">
                                    <div class="table-input-cell" style="width: 267px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="detail.subject" />
                                    </div>
                                    <div class="table-input-cell">
                                        <textarea class="table-textarea" :disabled="!isEditing" placeholder="입력" v-model="detail.detail"></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 2학년 진로선택과목 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('careerElective2')">
                        <h3 class="accordion-title">2학년 진로선택과목</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.careerElective2 }"
                        />
                    </div>

                    <div v-show="openSections.careerElective2" class="accordion-content">
                        <div class="subject-table-wrapper">
                            <div class="subject-grade-table">
                                <div class="subject-header-row">
                                    <div class="subject-header-cell required" style="width: 120px;">학기*</div>
                                    <div class="subject-header-cell required" style="width: 148px;">교과*</div>
                                    <div class="subject-header-cell required" style="width: 148px;">과목*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">단위수*</div>
                                    <div class="subject-header-cell" style="flex: 1;">원점수</div>
                                    <div class="subject-header-cell" style="flex: 1;">과목평균</div>
                                    <div class="subject-header-cell required" style="flex: 1;">성취도*</div>
                                    <div class="subject-header-cell" style="flex: 1;">수강자수</div>
                                    <div class="achievement-distribution-header" style="width: 240px;">
                                        <div class="achievement-distribution-title">성취도별 분포비율</div>
                                        <div class="achievement-distribution-subheader">
                                            <div class="subject-header-cell" style="width: 80px;">A</div>
                                            <div class="subject-header-cell" style="width: 80px;">B</div>
                                            <div class="subject-header-cell" style="width: 80px;">C</div>
                                        </div>
                                    </div>
                                </div>
                                <div v-for="(grade, idx) in careerElectiveGrades2" :key="idx" class="subject-data-row">
                                    <div class="table-input-cell" style="width: 120px;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.semester">
                                            <option :value="1">1</option>
                                            <option :value="2">2</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="width: 148px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" v-model="grade.subject" />
                                    </div>
                                    <div class="table-input-cell" style="width: 148px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.subjectName" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.unit" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.rawScore" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.avgScore" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.achievement">
                                            <option>선택</option>
                                            <option>A</option>
                                            <option>B</option>
                                            <option>C</option>
                                            <option>D</option>
                                            <option>E</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.numStudents" />
                                    </div>
                                    <div class="table-input-cell" style="width: 80px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" v-model="grade.ratioA" />
                                    </div>
                                    <div class="table-input-cell" style="width: 80px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" v-model="grade.ratioB" />
                                    </div>
                                    <div class="table-input-cell" style="width: 80px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" v-model="grade.ratioC" />
                                    </div>
                                </div>
                                <div class="subject-sum-row">
                                    <div class="sum-label" style="width: 267px;">이수단위합계</div>
                                    <div class="sum-value" style="flex: 1;">{{ careerElectiveGrades2.reduce((sum, g) => sum + (parseInt(g.unit) || 0), 0) }}</div>
                                </div>
                            </div>
                            <div class="subject-detail-table">
                                <div class="detail-header-row">
                                    <div class="detail-header-cell" style="width: 176px;">과목</div>
                                    <div class="detail-header-cell">세부능력 및 특기사항</div>
                                </div>
                                <div v-for="(detail, idx) in careerElectiveDetails2" :key="idx" class="detail-data-row">
                                    <div class="table-input-cell" style="width: 176px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="detail.subject" />
                                    </div>
                                    <div class="table-input-cell">
                                        <textarea class="table-textarea" :disabled="!isEditing" placeholder="입력" v-model="detail.detail"></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 2학년 체육ㆍ예술 과목 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('peArts2')">
                        <h3 class="accordion-title">2학년 체육ㆍ예술 과목</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.peArts2 }"
                        />
                    </div>

                    <div v-show="openSections.peArts2" class="accordion-content">
                        <div class="subject-table-wrapper">
                            <div class="subject-grade-table">
                                <div class="subject-header-row">
                                    <div class="subject-header-cell required" style="width: 120px;">학기*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">교과*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">과목*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">단위수*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">성취도*</div>
                                </div>
                                <div v-for="(grade, idx) in peArtsGrades2" :key="idx" class="subject-data-row">
                                    <div class="table-input-cell" style="width: 120px;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.semester">
                                            <option :value="1">1</option>
                                            <option :value="2">2</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" v-model="grade.subject" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.subjectName" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.unit" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.achievement">
                                            <option>선택</option>
                                            <option>A</option>
                                            <option>B</option>
                                            <option>C</option>
                                            <option>D</option>
                                            <option>E</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="subject-sum-row">
                                    <div class="sum-label" style="width: 297px;">이수단위합계</div>
                                    <div class="sum-value" style="flex: 1;">{{ peArtsGrades2.reduce((sum, g) => sum + (parseInt(g.unit) || 0), 0) }}</div>
                                </div>
                            </div>
                            <div class="subject-detail-table">
                                <div class="detail-header-row">
                                    <div class="detail-header-cell" style="width: 176px;">과목</div>
                                    <div class="detail-header-cell">세부능력 및 특기사항</div>
                                </div>
                                <div v-for="(detail, idx) in peArtsDetails2" :key="idx" class="detail-data-row">
                                    <div class="table-input-cell" style="width: 176px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="detail.subject" />
                                    </div>
                                    <div class="table-input-cell">
                                        <textarea class="table-textarea" :disabled="!isEditing" placeholder="입력" v-model="detail.detail"></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 3학년 일반선택과목 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('generalElective3')">
                        <h3 class="accordion-title">3학년 일반선택과목</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.generalElective3 }"
                        />
                    </div>

                    <div v-show="openSections.generalElective3" class="accordion-content">
                        <div class="subject-table-wrapper">
                            <div class="subject-grade-table">
                                <div class="subject-header-row">
                                    <div class="subject-header-cell required" style="width: 119px;">학기*</div>
                                    <div class="subject-header-cell required" style="width: 148px;">교과*</div>
                                    <div class="subject-header-cell required" style="width: 148px;">과목*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">단위수*</div>
                                    <div class="subject-header-cell" style="flex: 1;">원점수</div>
                                    <div class="subject-header-cell" style="flex: 1;">과목평균</div>
                                    <div class="subject-header-cell" style="flex: 1;">표준편차</div>
                                    <div class="subject-header-cell required" style="flex: 1;">성취도*</div>
                                    <div class="subject-header-cell" style="flex: 1;">수강자수</div>
                                    <div class="subject-header-cell required" style="flex: 1;">석차등급*</div>
                                </div>
                                <div v-for="(grade, idx) in generalElectiveGrades3" :key="idx" class="subject-data-row">
                                    <div class="table-input-cell" style="width: 120px;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.semester">
                                            <option :value="1">1</option>
                                            <option :value="2">2</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="width: 148px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" v-model="grade.subject" />
                                    </div>
                                    <div class="table-input-cell" style="width: 148px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.subjectName" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.unit" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.rawScore" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.avgScore" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.stdDev" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.achievement">
                                            <option>선택</option>
                                            <option>A</option>
                                            <option>B</option>
                                            <option>C</option>
                                            <option>D</option>
                                            <option>E</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.numStudents" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.rank" />
                                    </div>
                                </div>
                                <div class="subject-sum-row">
                                    <div class="sum-label" style="width: 267px;">이수단위합계</div>
                                    <div class="sum-value" style="flex: 1;">{{ generalElectiveGrades3.reduce((sum, g) => sum + (parseInt(g.unit) || 0), 0) }}</div>
                                </div>
                            </div>
                            <div class="subject-detail-table">
                                <div class="detail-header-row">
                                    <div class="detail-header-cell" style="width: 267px;">과목</div>
                                    <div class="detail-header-cell">세부능력 및 특기사항</div>
                                </div>
                                <div v-for="(detail, idx) in generalElectiveDetails3" :key="idx" class="detail-data-row">
                                    <div class="table-input-cell" style="width: 267px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="detail.subject" />
                                    </div>
                                    <div class="table-input-cell">
                                        <textarea class="table-textarea" :disabled="!isEditing" placeholder="입력" v-model="detail.detail"></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 3학년 진로선택과목 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('careerElective3')">
                        <h3 class="accordion-title">3학년 진로선택과목</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.careerElective3 }"
                        />
                    </div>

                    <div v-show="openSections.careerElective3" class="accordion-content">
                        <div class="subject-table-wrapper">
                            <div class="subject-grade-table">
                                <div class="subject-header-row">
                                    <div class="subject-header-cell required" style="width: 120px;">학기*</div>
                                    <div class="subject-header-cell required" style="width: 148px;">교과*</div>
                                    <div class="subject-header-cell required" style="width: 148px;">과목*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">단위수*</div>
                                    <div class="subject-header-cell" style="flex: 1;">원점수</div>
                                    <div class="subject-header-cell" style="flex: 1;">과목평균</div>
                                    <div class="subject-header-cell required" style="flex: 1;">성취도*</div>
                                    <div class="subject-header-cell" style="flex: 1;">수강자수</div>
                                    <div class="achievement-distribution-header" style="width: 240px;">
                                        <div class="achievement-distribution-title">성취도별 분포비율</div>
                                        <div class="achievement-distribution-subheader">
                                            <div class="subject-header-cell" style="width: 80px;">A</div>
                                            <div class="subject-header-cell" style="width: 80px;">B</div>
                                            <div class="subject-header-cell" style="width: 80px;">C</div>
                                        </div>
                                    </div>
                                </div>
                                <div v-for="(grade, idx) in careerElectiveGrades3" :key="idx" class="subject-data-row">
                                    <div class="table-input-cell" style="width: 120px;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.semester">
                                            <option :value="1">1</option>
                                            <option :value="2">2</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="width: 148px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" v-model="grade.subject" />
                                    </div>
                                    <div class="table-input-cell" style="width: 148px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.subjectName" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.unit" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.rawScore" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.avgScore" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.achievement">
                                            <option>선택</option>
                                            <option>A</option>
                                            <option>B</option>
                                            <option>C</option>
                                            <option>D</option>
                                            <option>E</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.numStudents" />
                                    </div>
                                    <div class="table-input-cell" style="width: 80px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" v-model="grade.ratioA" />
                                    </div>
                                    <div class="table-input-cell" style="width: 80px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" v-model="grade.ratioB" />
                                    </div>
                                    <div class="table-input-cell" style="width: 80px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" v-model="grade.ratioC" />
                                    </div>
                                </div>
                                <div class="subject-sum-row">
                                    <div class="sum-label" style="width: 267px;">이수단위합계</div>
                                    <div class="sum-value" style="flex: 1;">{{ careerElectiveGrades3.reduce((sum, g) => sum + (parseInt(g.unit) || 0), 0) }}</div>
                                </div>
                            </div>
                            <div class="subject-detail-table">
                                <div class="detail-header-row">
                                    <div class="detail-header-cell" style="width: 176px;">과목</div>
                                    <div class="detail-header-cell">세부능력 및 특기사항</div>
                                </div>
                                <div v-for="(detail, idx) in careerElectiveDetails3" :key="idx" class="detail-data-row">
                                    <div class="table-input-cell" style="width: 176px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="detail.subject" />
                                    </div>
                                    <div class="table-input-cell">
                                        <textarea class="table-textarea" :disabled="!isEditing" placeholder="입력" v-model="detail.detail"></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 3학년 체육ㆍ예술 과목 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('peArts3')">
                        <h3 class="accordion-title">3학년 체육ㆍ예술 과목</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.peArts3 }"
                        />
                    </div>

                    <div v-show="openSections.peArts3" class="accordion-content">
                        <div class="subject-table-wrapper">
                            <div class="subject-grade-table">
                                <div class="subject-header-row">
                                    <div class="subject-header-cell required" style="width: 120px;">학기*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">교과*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">과목*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">단위수*</div>
                                    <div class="subject-header-cell required" style="flex: 1;">성취도*</div>
                                </div>
                                <div v-for="(grade, idx) in peArtsGrades3" :key="idx" class="subject-data-row">
                                    <div class="table-input-cell" style="width: 120px;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.semester">
                                            <option :value="1">1</option>
                                            <option :value="2">2</option>
                                        </select>
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" v-model="grade.subject" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.subjectName" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="grade.unit" />
                                    </div>
                                    <div class="table-input-cell" style="flex: 1;">
                                        <select class="table-select" :disabled="!isEditing" v-model="grade.achievement">
                                            <option>선택</option>
                                            <option>A</option>
                                            <option>B</option>
                                            <option>C</option>
                                            <option>D</option>
                                            <option>E</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="subject-sum-row">
                                    <div class="sum-label" style="width: 297px;">이수단위합계</div>
                                    <div class="sum-value" style="flex: 1;">{{ peArtsGrades3.reduce((sum, g) => sum + (parseInt(g.unit) || 0), 0) }}</div>
                                </div>
                            </div>
                            <div class="subject-detail-table">
                                <div class="detail-header-row">
                                    <div class="detail-header-cell" style="width: 176px;">과목</div>
                                    <div class="detail-header-cell">세부능력 및 특기사항</div>
                                </div>
                                <div v-for="(detail, idx) in peArtsDetails3" :key="idx" class="detail-data-row">
                                    <div class="table-input-cell" style="width: 176px;">
                                        <input type="text" class="table-input" :disabled="!isEditing" placeholder="입력" v-model="detail.subject" />
                                    </div>
                                    <div class="table-input-cell">
                                        <textarea class="table-textarea" :disabled="!isEditing" placeholder="입력" v-model="detail.detail"></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 체육·예술 폼 (모바일용) -->
                        <div class="pe-arts-form-mobile">
                            <!-- 첫 번째 섹션 -->
                            <div class="pe-arts-section">
                                <!-- 학기 -->
                                <div class="form-row">
                                    <div class="form-label-subject">학기 <span class="required-mark">*</span></div>
                                    <div class="form-input-wrapper-subject-select">
                                        <select class="form-select-mobile">
                                            <option>1</option>
                                            <option>2</option>
                                        </select>
                                    </div>
                                </div>

                                <!-- 교과 -->
                                <div class="form-row">
                                    <div class="form-label-subject">교과 <span class="required-mark">*</span></div>
                                    <div class="form-input-wrapper-subject">
                                        <input type="text" class="form-input-mobile" placeholder="입력" />
                                    </div>
                                </div>

                                <!-- 과목 -->
                                <div class="form-row">
                                    <div class="form-label-subject">과목 <span class="required-mark">*</span></div>
                                    <div class="form-input-wrapper-subject">
                                        <input type="text" class="form-input-mobile" placeholder="입력" />
                                    </div>
                                </div>

                                <!-- 단위수 -->
                                <div class="form-row">
                                    <div class="form-label-subject">단위수 <span class="required-mark">*</span></div>
                                    <div class="form-input-wrapper-subject">
                                        <input type="text" class="form-input-mobile" placeholder="입력" />
                                    </div>
                                </div>

                                <!-- 성취도 -->
                                <div class="form-row">
                                    <div class="form-label-subject">성취도 <span class="required-mark">*</span></div>
                                    <div class="form-input-wrapper-subject">
                                        <select class="form-select-mobile">
                                            <option>1</option>
                                            <option>A</option>
                                            <option>B</option>
                                            <option>C</option>
                                        </select>
                                    </div>
                                </div>

                                <!-- 이수단위합계 -->
                                <div class="form-row">
                                    <div class="form-label-subject">이수단위합계</div>
                                    <div class="form-value-wrapper">
                                        <span class="form-value">0</span>
                                    </div>
                                </div>
                            </div>

                            <!-- 두 번째 섹션 -->
                            <div class="pe-arts-section">
                                <!-- 학기 -->
                                <div class="form-row">
                                    <div class="form-label-subject">학기 <span class="required-mark">*</span></div>
                                    <div class="form-input-wrapper-subject-select">
                                        <select class="form-select-mobile">
                                            <option>1</option>
                                            <option>2</option>
                                        </select>
                                    </div>
                                </div>

                                <!-- 교과 -->
                                <div class="form-row">
                                    <div class="form-label-subject">교과 <span class="required-mark">*</span></div>
                                    <div class="form-input-wrapper-subject">
                                        <input type="text" class="form-input-mobile" placeholder="입력" />
                                    </div>
                                </div>

                                <!-- 과목 -->
                                <div class="form-row">
                                    <div class="form-label-subject">과목 <span class="required-mark">*</span></div>
                                    <div class="form-input-wrapper-subject">
                                        <input type="text" class="form-input-mobile" placeholder="입력" />
                                    </div>
                                </div>

                                <!-- 단위수 -->
                                <div class="form-row">
                                    <div class="form-label-subject">단위수 <span class="required-mark">*</span></div>
                                    <div class="form-input-wrapper-subject">
                                        <input type="text" class="form-input-mobile" placeholder="입력" />
                                    </div>
                                </div>

                                <!-- 성취도 -->
                                <div class="form-row">
                                    <div class="form-label-subject">성취도 <span class="required-mark">*</span></div>
                                    <div class="form-input-wrapper-subject">
                                        <select class="form-select-mobile">
                                            <option>1</option>
                                            <option>A</option>
                                            <option>B</option>
                                            <option>C</option>
                                        </select>
                                    </div>
                                </div>

                                <!-- 이수단위합계 -->
                                <div class="form-row">
                                    <div class="form-label-subject">이수단위합계</div>
                                    <div class="form-value-wrapper">
                                        <span class="form-value">0</span>
                                    </div>
                                </div>
                            </div>

                            <!-- 세 번째 섹션 -->
                            <div class="pe-arts-detail-section">
                                <!-- 과목 -->
                                <div class="form-row">
                                    <div class="form-label-subject">과목</div>
                                    <div class="form-input-wrapper-subject">
                                        <input type="text" class="form-input-mobile" placeholder="입력" />
                                    </div>
                                </div>

                                <!-- 세부능력 및 특기사항 -->
                                <div class="form-detail-row">
                                    <div class="form-detail-label">세부능력 및 특기사항</div>
                                    <div class="form-detail-input-wrapper">
                                        <textarea class="form-textarea-subject" placeholder="입력"></textarea>
                                    </div>
                                </div>
                            </div>

                            <!-- 네 번째 섹션 -->
                            <div class="pe-arts-detail-section">
                                <!-- 과목 -->
                                <div class="form-row">
                                    <div class="form-label-subject">과목</div>
                                    <div class="form-input-wrapper-subject">
                                        <input type="text" class="form-input-mobile" placeholder="입력" />
                                    </div>
                                </div>

                                <!-- 세부능력 및 특기사항 -->
                                <div class="form-detail-row">
                                    <div class="form-detail-label">세부능력 및 특기사항</div>
                                    <div class="form-detail-input-wrapper">
                                        <textarea class="form-textarea-subject" placeholder="입력"></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 행동 특성 및 종합 의견 Section -->
                <div class="accordion-section">
                    <div class="accordion-header" @click="toggleSection('behavior')">
                        <h3 class="accordion-title">행동 특성 및 종합 의견</h3>
                        <img
                            src="@/assets/icons/icon-arrow-up.svg"
                            alt="toggle"
                            class="accordion-icon"
                            :class="{ 'accordion-icon--open': openSections.behavior }"
                        />
                    </div>

                    <div v-show="openSections.behavior" class="accordion-content">
                        <div class="behavior-table behavior-pc">
                            <!-- 테이블 헤더 -->
                            <div class="behavior-header-row">
                                <div class="behavior-header-cell" style="width: 100px;">학년*</div>
                                <div class="behavior-header-cell" style="flex: 1;">행동특성 및 종합의견</div>
                            </div>

                            <!-- 테이블 데이터 행 -->
                            <div v-for="(behavior, idx) in behaviorData" :key="idx" class="behavior-data-row">
                                <div class="behavior-input-cell" style="width: 100px;">
                                    <select class="table-select" :disabled="!isEditing" v-model="behavior.grade">
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                        <option :value="3">3</option>
                                    </select>
                                </div>
                                <div class="behavior-input-cell" style="flex: 1;">
                                    <textarea class="table-textarea" :disabled="!isEditing" placeholder="입력" v-model="behavior.opinion"></textarea>
                                </div>
                            </div>
                        </div>

                        <!-- 행동특성 폼 (모바일용) -->
                        <div class="behavior-form-mobile">
                            <!-- 학년 -->
                            <div class="form-row">
                                <div class="form-label-behavior">학년 <span class="required-mark">*</span></div>
                                <div class="form-input-wrapper-behavior-select">
                                    <select class="form-select-mobile">
                                        <option>1</option>
                                        <option>2</option>
                                        <option>3</option>
                                    </select>
                                </div>
                            </div>

                            <!-- 종합의견 -->
                            <div class="form-row-full">
                                <div class="form-label-behavior">종합의견</div>
                                <div class="form-input-wrapper-behavior-full">
                                    <textarea class="form-textarea-behavior" placeholder="입력"></textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Navigation Buttons -->
            <div class="navigation-buttons">
                <Button
                    :padding="'10px 15px 10px 18px'"
                    :fontSize="24"
                    :fontWeight="600"
                    backgroundColor="#FFFFFF"
                    borderColor="#1144FF"
                    borderStyle="solid"
                    borderWidth="1px"
                    textColor="#1144FF"
                    borderRadius="6px"
                    iconPosition="right"
                    iconType="arrow"
                    iconColor="blue"
                    @click="goToNext"
                >
                    다음으로
                </Button>
            </div>

        <!-- Upload Modal -->
        <RecordUploadModal
            :isOpen="isUploadModalOpen"
            @close="handleModalClose"
            @save="handleModalSave"
            @error="handleModalError"
        />
    </Layout>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch, onBeforeUnmount } from 'vue'
import { useRouter, useRoute, onBeforeRouteLeave } from 'vue-router'
import Layout from './Layout.vue'
import Button from '@/components/common/Button.vue'
import RecordUploadModal from '@/components/modal/RecordUploadModal.vue'
import api, { getModifyStatus, useModifyCount } from '@/utils/api'
import { useAnalysisState } from '@/composables/useAnalysisState'

// Props로 모드 구분 (register: 등록, modify: 수정)
const props = defineProps({
    mode: {
        type: String,
        default: 'register',
        validator: (value) => ['register', 'modify'].includes(value)
    }
})

const router = useRouter()
const route = useRoute()

// 데이터 보존 composable
const { saveState, getState, clearSection } = useAnalysisState()

// 수시/정시 구분 (query parameter에서 읽음)
const admissionType = computed(() => route.query.type || 'early')
const admissionSubType = computed(() => route.query.subType || 'record')

// 아이콘 import
const alertCircleIcon = new URL('@/assets/icons/alert-circle.svg', import.meta.url).href

// 수정 모드 관련 상태
const modifyStatus = ref({
    canModify: true,
    modifyCount: 0,
    maxModifyCount: 1,
    hasPaidReport: false,
    message: ''
})
const isCheckingModifyStatus = ref(false)

// 수정 모드인지 확인
const isModifyMode = computed(() => props.mode === 'modify')

// 수정 상태 확인 (modify 모드에서만)
const checkModifyStatus = async () => {
    if (!isModifyMode.value) return

    isCheckingModifyStatus.value = true
    try {
        const response = await getModifyStatus()
        if (response.data.success) {
            modifyStatus.value = response.data.data
        }
    } catch (error) {
        console.error('수정 상태 조회 실패:', error)
    } finally {
        isCheckingModifyStatus.value = false
    }
}

// 기존 생기부 데이터 불러오기
const fetchExistingRecords = async () => {
    try {
        // 생활기록부 데이터 조회
        const recordsResponse = await api.get('/student-profile/records')
        if (recordsResponse.data.success) {
            const { records, activities, certifications } = recordsResponse.data.data

            // 출결 데이터 매핑
            if (records && records.length > 0) {
                records.forEach(record => {
                    const gradeIndex = (record.year || 1) - 1
                    if (gradeIndex >= 0 && gradeIndex < 3) {
                        attendanceData.value[gradeIndex] = {
                            grade: record.year || gradeIndex + 1,
                            classDays: record.attendanceDays || '',
                            absenceSick: record.absenceDaysDisease || 0,
                            absenceUnauthorized: record.absenceDaysUnauthorized || 0,
                            absenceOther: record.absenceDaysEtc || 0,
                            lateSick: record.tardinessDisease || 0,
                            lateUnauthorized: record.tardinessUnauthorized || 0,
                            lateOther: record.tardinessEtc || 0,
                            earlyLeaveSick: record.earlyLeaveDisease || 0,
                            earlyLeaveUnauthorized: record.earlyLeaveUnauthorized || 0,
                            earlyLeaveOther: record.earlyLeaveEtc || 0,
                            resultSick: record.absenceDuringClassDisease || 0,
                            resultUnauthorized: record.absenceDuringClassUnauthorized || 0,
                            resultOther: record.absenceDuringClassEtc || 0,
                            note: record.attendanceNote || ''
                        }

                        // 행동특성 매핑
                        if (record.teacherComment) {
                            behaviorData.value[gradeIndex] = {
                                grade: record.year || gradeIndex + 1,
                                opinion: record.teacherComment || ''
                            }
                        }
                    }
                })
            }

            // 자격증 매핑
            if (certifications && certifications.length > 0) {
                certificateData.value = certifications.map(c => ({
                    category: c.certificationType || '',
                    name: c.certificationName || '',
                    number: c.certificationNumber || '',
                    date: c.acquisitionDate ? c.acquisitionDate.split('T')[0] : '',
                    issuer: c.issuingOrganization || ''
                }))
            }

            // 활동 데이터 매핑
            if (activities && activities.length > 0) {
                activities.forEach(act => {
                    const gradeIndex = (act.year || 1) - 1
                    if (gradeIndex >= 0 && gradeIndex < 3) {
                        if (act.activityType === 'autonomous') {
                            creativeActivityData.value[gradeIndex].autonomous = {
                                time: act.activityHours || 0,
                                detail: act.activityContent || ''
                            }
                        } else if (act.activityType === 'club') {
                            creativeActivityData.value[gradeIndex].club = {
                                time: act.activityHours || 0,
                                detail: act.activityContent || '',
                                extra: act.activityName || ''
                            }
                        } else if (act.activityType === 'career') {
                            creativeActivityData.value[gradeIndex].career = {
                                time: act.activityHours || 0,
                                detail: act.activityContent || '',
                                hope: act.activityName || ''
                            }
                        } else if (act.activityType === 'volunteer') {
                            volunteerData.value.push({
                                grade: act.year || 1,
                                dateOrPeriod: act.activityPeriod || '',
                                place: act.activityName || '',
                                content: act.activityContent || '',
                                hours: act.activityHours || 0
                            })
                        }
                    }
                })
                // 빈 봉사활동 항목 제거
                if (volunteerData.value.length > 1) {
                    volunteerData.value = volunteerData.value.filter(v => v.dateOrPeriod || v.place || v.content || v.hours > 0)
                }
            }
        }

        // 성적 데이터 조회
        const gradesResponse = await api.get('/student-profile/grades')
        if (gradesResponse.data.success) {
            const { subjectScores } = gradesResponse.data.data

            if (subjectScores && subjectScores.length > 0) {
                // 학년별로 분류
                const grade1General = [], grade1Career = [], grade1PeArts = []
                const grade2General = [], grade2Career = [], grade2PeArts = []
                const grade3General = [], grade3Career = [], grade3PeArts = []

                subjectScores.forEach(s => {
                    const subjectData = {
                        semester: s.semester || 1,
                        subject: s.subjectDivision || '교과',
                        subjectName: s.subjectName || '',
                        unit: s.credits || '',
                        rawScore: s.rawScore || '',
                        avgScore: s.subjectAverage || '',
                        stdDev: s.standardDeviation || '',
                        achievement: s.achievementLevel || '선택',
                        numStudents: s.totalStudents || '',
                        rank: s.classRank || '',
                        ratioA: s.achievementLevelDistributionA || '',
                        ratioB: s.achievementLevelDistributionB || '',
                        ratioC: s.achievementLevelDistributionC || ''
                    }

                    const year = s.year || 1
                    const category = s.subjectCategory || 'general'

                    if (year === 1) {
                        if (category === 'arts') grade1PeArts.push(subjectData)
                        else if (category === 'career') grade1Career.push(subjectData)
                        else grade1General.push(subjectData)
                    } else if (year === 2) {
                        if (category === 'arts') grade2PeArts.push(subjectData)
                        else if (category === 'career') grade2Career.push(subjectData)
                        else grade2General.push(subjectData)
                    } else if (year === 3) {
                        if (category === 'arts') grade3PeArts.push(subjectData)
                        else if (category === 'career') grade3Career.push(subjectData)
                        else grade3General.push(subjectData)
                    }
                })

                // 1학년 데이터
                if (grade1General.length > 0) generalElectiveGrades.value = grade1General
                if (grade1Career.length > 0) careerElectiveGrades.value = grade1Career
                if (grade1PeArts.length > 0) peArtsGrades.value = grade1PeArts

                // 2학년 데이터
                if (grade2General.length > 0) generalElectiveGrades2.value = grade2General
                if (grade2Career.length > 0) careerElectiveGrades2.value = grade2Career
                if (grade2PeArts.length > 0) peArtsGrades2.value = grade2PeArts

                // 3학년 데이터
                if (grade3General.length > 0) generalElectiveGrades3.value = grade3General
                if (grade3Career.length > 0) careerElectiveGrades3.value = grade3Career
                if (grade3PeArts.length > 0) peArtsGrades3.value = grade3PeArts
            }
        }

        // 데이터가 있으면 섹션 열기
        const hasData = attendanceData.value.some(a => a.classDays) ||
                        certificateData.value.some(c => c.name) ||
                        volunteerData.value.some(v => v.dateOrPeriod)

        if (hasData) {
            Object.keys(openSections.value).forEach(key => {
                openSections.value[key] = true
            })
        }

    } catch (error) {
        console.error('기존 생기부 데이터 조회 실패:', error)
    }
}

onMounted(async () => {
    if (isModifyMode.value) {
        checkModifyStatus()
    }

    // 기존 생기부 데이터 불러오기
    await fetchExistingRecords()

    // localStorage에 저장된 데이터가 있으면 복원 (탭 이동 시 데이터 보존)
    restoreFromLocalStorage()
})

// 탭 이동 시 데이터 보존 - 페이지 떠날 때 저장
onBeforeRouteLeave((to, from, next) => {
    saveToLocalStorage()
    next()
})

// localStorage에 현재 폼 데이터 저장
const saveToLocalStorage = () => {
    const formData = {
        attendanceData: attendanceData.value,
        certificateData: certificateData.value,
        awardData: awardData.value,
        readingData: readingData.value,
        creativeActivityData: creativeActivityData.value,
        volunteerData: volunteerData.value,
        behaviorData: behaviorData.value,
        openSections: openSections.value
    }
    saveState('studentRecord', formData)
}

// localStorage에서 폼 데이터 복원
const restoreFromLocalStorage = () => {
    const saved = getState('studentRecord')
    if (saved) {
        // 저장된 데이터가 있으면 복원
        if (saved.attendanceData) attendanceData.value = saved.attendanceData
        if (saved.certificateData) certificateData.value = saved.certificateData
        if (saved.awardData) awardData.value = saved.awardData
        if (saved.readingData) readingData.value = saved.readingData
        if (saved.creativeActivityData) creativeActivityData.value = saved.creativeActivityData
        if (saved.volunteerData) volunteerData.value = saved.volunteerData
        if (saved.behaviorData) behaviorData.value = saved.behaviorData
        if (saved.openSections) openSections.value = saved.openSections
    }
}

// 아코디언 섹션 상태
const openSections = ref({
    attendance: false,
    creativeActivity: false,
    subjectDevelopment: false,
    certificateCareer: false,
    awards: false,
    readingRecords: false,
    volunteer: false,
    generalElective: false,
    careerElective: false,
    peArts: false,
    generalElective2: false,
    careerElective2: false,
    peArts2: false,
    generalElective3: false,
    careerElective3: false,
    peArts3: false,
    behavior: false
})

// 모달 상태
const isUploadModalOpen = ref(false)

// 수정 모드 상태 (true일 때만 입력 필드 활성화)
const isEditing = ref(false)

// ===== 폼 데이터 =====

// 출결상황 데이터 (학년별)
const attendanceData = ref([
    { grade: 1, classDays: '', absenceSick: 0, absenceUnauthorized: 0, absenceOther: 0, lateSick: 0, lateUnauthorized: 0, lateOther: 0, earlyLeaveSick: 0, earlyLeaveUnauthorized: 0, earlyLeaveOther: 0, resultSick: 0, resultUnauthorized: 0, resultOther: 0, note: '' },
    { grade: 2, classDays: '', absenceSick: 0, absenceUnauthorized: 0, absenceOther: 0, lateSick: 0, lateUnauthorized: 0, lateOther: 0, earlyLeaveSick: 0, earlyLeaveUnauthorized: 0, earlyLeaveOther: 0, resultSick: 0, resultUnauthorized: 0, resultOther: 0, note: '' },
    { grade: 3, classDays: '', absenceSick: 0, absenceUnauthorized: 0, absenceOther: 0, lateSick: 0, lateUnauthorized: 0, lateOther: 0, earlyLeaveSick: 0, earlyLeaveUnauthorized: 0, earlyLeaveOther: 0, resultSick: 0, resultUnauthorized: 0, resultOther: 0, note: '' }
])

// 자격증 데이터
const certificateData = ref([
    { category: '', name: '', number: '', date: '', issuer: '' }
])

// 수상경력 데이터
const awardData = ref([
    { 학년: null, 학기: null, 수상명: '', 등급: '', 수상연월일: '', 수여기관: '', 참가대상: '' }
])

// 독서활동 데이터 (2024 대입부터 미반영 - 데이터 있을 때만 표시)
const readingData = ref([])

// 행 추가 함수
const addAwardRow = () => {
    awardData.value.push({ 학년: null, 학기: null, 수상명: '', 등급: '', 수상연월일: '', 수여기관: '', 참가대상: '' })
}

const addReadingRow = () => {
    readingData.value.push({ year: 1, bookTitle: '', author: '' })
}

// 독서활동 데이터 유무 (데이터 있을 때만 섹션 표시)
const hasReadingData = computed(() => {
    return readingData.value.some(r => r.bookTitle && r.bookTitle.trim() !== '')
})

// 창의적 체험 활동 데이터 (학년별)
const creativeActivityData = ref([
    { grade: 1, autonomous: { time: 0, detail: '' }, club: { time: 0, detail: '', extra: '' }, career: { time: 0, detail: '', hope: '' } },
    { grade: 2, autonomous: { time: 0, detail: '' }, club: { time: 0, detail: '', extra: '' }, career: { time: 0, detail: '', hope: '' } },
    { grade: 3, autonomous: { time: 0, detail: '' }, club: { time: 0, detail: '', extra: '' }, career: { time: 0, detail: '', hope: '' } }
])

// 봉사활동 데이터
const volunteerData = ref([
    { grade: 1, dateOrPeriod: '', place: '', content: '', hours: 0 }
])

// 1학년 일반선택과목 성적
const generalElectiveGrades = ref([
    { semester: 1, subject: '교과', subjectName: '', unit: '', rawScore: '', avgScore: '', stdDev: '', achievement: '선택', numStudents: '', rank: '' }
])

// 1학년 일반선택과목 세부능력
const generalElectiveDetails = ref([
    { subject: '', detail: '' }
])

// 1학년 진로선택과목 성적
const careerElectiveGrades = ref([
    { semester: 1, subject: '교과', subjectName: '', unit: '', rawScore: '', avgScore: '', achievement: '선택', numStudents: '', ratioA: '', ratioB: '', ratioC: '' }
])

// 1학년 진로선택과목 세부능력
const careerElectiveDetails = ref([
    { subject: '', detail: '' }
])

// 1학년 체육예술 과목 성적
const peArtsGrades = ref([
    { semester: 1, subject: '교과', subjectName: '', unit: '', achievement: '선택' }
])

// 1학년 체육예술 세부능력
const peArtsDetails = ref([
    { subject: '', detail: '' }
])

// 2학년 일반선택과목 성적
const generalElectiveGrades2 = ref([
    { semester: 1, subject: '교과', subjectName: '', unit: '', rawScore: '', avgScore: '', stdDev: '', achievement: '선택', numStudents: '', rank: '' }
])

// 2학년 일반선택과목 세부능력
const generalElectiveDetails2 = ref([
    { subject: '', detail: '' }
])

// 2학년 진로선택과목 성적
const careerElectiveGrades2 = ref([
    { semester: 1, subject: '교과', subjectName: '', unit: '', rawScore: '', avgScore: '', achievement: '선택', numStudents: '', ratioA: '', ratioB: '', ratioC: '' }
])

// 2학년 진로선택과목 세부능력
const careerElectiveDetails2 = ref([
    { subject: '', detail: '' }
])

// 2학년 체육예술 과목 성적
const peArtsGrades2 = ref([
    { semester: 1, subject: '교과', subjectName: '', unit: '', achievement: '선택' }
])

// 2학년 체육예술 세부능력
const peArtsDetails2 = ref([
    { subject: '', detail: '' }
])

// 3학년 일반선택과목 성적
const generalElectiveGrades3 = ref([
    { semester: 1, subject: '교과', subjectName: '', unit: '', rawScore: '', avgScore: '', stdDev: '', achievement: '선택', numStudents: '', rank: '' }
])

// 3학년 일반선택과목 세부능력
const generalElectiveDetails3 = ref([
    { subject: '', detail: '' }
])

// 3학년 진로선택과목 성적
const careerElectiveGrades3 = ref([
    { semester: 1, subject: '교과', subjectName: '', unit: '', rawScore: '', avgScore: '', achievement: '선택', numStudents: '', ratioA: '', ratioB: '', ratioC: '' }
])

// 3학년 진로선택과목 세부능력
const careerElectiveDetails3 = ref([
    { subject: '', detail: '' }
])

// 3학년 체육예술 과목 성적
const peArtsGrades3 = ref([
    { semester: 1, subject: '교과', subjectName: '', unit: '', achievement: '선택' }
])

// 3학년 체육예술 세부능력
const peArtsDetails3 = ref([
    { subject: '', detail: '' }
])

// 행동 특성 및 종합 의견 (학년별)
const behaviorData = ref([
    { grade: 1, opinion: '' },
    { grade: 2, opinion: '' },
    { grade: 3, opinion: '' }
])

const toggleSection = (section) => {
    openSections.value[section] = !openSections.value[section]
}

const goToPrevious = () => {
    router.back()
}

const goToNext = async () => {
    // 수정 모드이고 유료 리포트가 있는 경우, 수정 횟수 차감
    if (isModifyMode.value && modifyStatus.value.hasPaidReport && modifyStatus.value.canModify) {
        try {
            const response = await useModifyCount()
            if (response.data.success) {
                console.log('수정 횟수 차감:', response.data.data)
                alert('수정이 완료되었습니다. 이후 분석은 무료 버전만 제공됩니다.')
            }
        } catch (error) {
            console.error('수정 횟수 차감 실패:', error)
            // 수정 제한 초과인 경우 경고
            if (error.response?.data?.error?.code === 'MODIFY_LIMIT_EXCEEDED') {
                alert('수정 횟수를 모두 사용했습니다. 이후 분석은 무료 버전만 제공됩니다.')
            }
        }
    }
    router.push(`/ai/target-university-selection?type=${admissionType.value}&subType=${admissionSubType.value}`)
}

const handleUpload = () => {
    isUploadModalOpen.value = true
}

const handleEdit = () => {
    // 수정 버튼 클릭 시 입력 필드 활성화
    isEditing.value = true
}

const finishEdit = async () => {
    // 서버에 저장
    await saveToServer()

    // 수정 완료 - 입력 필드 비활성화
    isEditing.value = false
    alert('수정이 완료되었습니다.')
}

const handleModalClose = () => {
    isUploadModalOpen.value = false
}

/**
 * 추출된 데이터를 폼에 채우는 함수
 */
const fillFormWithExtractedData = (data) => {
    console.log('Filling form with data:', data)

    // 1. 출결상황 채우기
    if (data.attendance) {
        const gradeMap = { '1학년': 0, '2학년': 1, '3학년': 2 }
        Object.entries(data.attendance).forEach(([gradeName, att]) => {
            const idx = gradeMap[gradeName]
            if (idx !== undefined && attendanceData.value[idx]) {
                attendanceData.value[idx].classDays = att.수업일수 || ''
                // API returns flat keys like 결석_질병, not nested 결석.질병
                attendanceData.value[idx].absenceSick = att.결석_질병 ?? 0
                attendanceData.value[idx].absenceUnauthorized = att.결석_미인정 ?? 0
                attendanceData.value[idx].absenceOther = att.결석_기타 ?? 0
                attendanceData.value[idx].lateSick = att.지각_질병 ?? 0
                attendanceData.value[idx].lateUnauthorized = att.지각_미인정 ?? 0
                attendanceData.value[idx].lateOther = att.지각_기타 ?? 0
                attendanceData.value[idx].earlyLeaveSick = att.조퇴_질병 ?? 0
                attendanceData.value[idx].earlyLeaveUnauthorized = att.조퇴_미인정 ?? 0
                attendanceData.value[idx].earlyLeaveOther = att.조퇴_기타 ?? 0
                attendanceData.value[idx].resultSick = att.결과_질병 ?? 0
                attendanceData.value[idx].resultUnauthorized = att.결과_미인정 ?? 0
                attendanceData.value[idx].resultOther = att.결과_기타 ?? 0
                attendanceData.value[idx].note = att.특기사항 || ''
            }
        })
    }

    // 2. 자격증 채우기
    if (data.qualification && data.qualification.length > 0) {
        certificateData.value = data.qualification.map(q => ({
            category: q.구분 || '',
            name: q.명칭 || q.종류 || '',
            number: q.번호 || q.내용 || '',
            date: q.취득년월일 || '',
            issuer: q.발급기관 || ''
        }))
    }

    // 2-1. 수상경력 채우기
    if (data.award && data.award.length > 0) {
        awardData.value = data.award.map(a => ({
            학년: a.학년 || null,
            학기: a.학기 || null,
            수상명: a.수상명 || '',
            등급: a.등급 || '',
            수상연월일: a.수상연월일 || '',
            수여기관: a.수여기관 || '',
            참가대상: a.참가대상 || ''
        }))
        console.log('Loaded awards:', awardData.value.length, 'records')
    }

    // 3. 창의적 체험 활동 채우기
    if (data.creative) {
        const gradeMap = { '1학년': 0, '2학년': 1, '3학년': 2 }
        Object.entries(data.creative).forEach(([gradeName, activities]) => {
            const idx = gradeMap[gradeName]
            if (idx !== undefined && creativeActivityData.value[idx]) {
                // 자율활동
                if (activities.자율활동) {
                    creativeActivityData.value[idx].autonomous.time = activities.자율활동.시간 || 0
                    creativeActivityData.value[idx].autonomous.detail = activities.자율활동.특기사항 || ''
                }
                // 동아리활동
                if (activities.동아리활동) {
                    creativeActivityData.value[idx].club.time = activities.동아리활동.시간 || 0
                    creativeActivityData.value[idx].club.detail = activities.동아리활동.특기사항 || ''
                    creativeActivityData.value[idx].club.extra = activities.동아리활동.자율동아리 || ''
                }
                // 진로활동
                if (activities.진로활동) {
                    creativeActivityData.value[idx].career.time = activities.진로활동.시간 || 0
                    creativeActivityData.value[idx].career.detail = activities.진로활동.특기사항 || ''
                    creativeActivityData.value[idx].career.hope = activities.진로활동.희망분야 || ''
                }
            }
        })
    }

    // 4. 봉사활동 채우기
    // Python API: { 학년, "일자 또는 기간", "장소 및 활동내용": "(학교)샘플고등학교 봉사활동 소양교육", 시간, 누계시간 }
    if (data.volunteer && Array.isArray(data.volunteer) && data.volunteer.length > 0) {
        volunteerData.value = data.volunteer.map(v => {
            // "장소 및 활동내용"을 place와 content로 분리
            // 예: "(학교)샘플고등학교 봉사활동 소양교육" -> place: "(학교)샘플고등학교", content: "봉사활동 소양교육"
            // 예: "(학교)샘플 고등학교 봉사활동" -> place: "(학교)샘플 고등학교", content: "봉사활동"
            const fullContent = v['장소 및 활동내용'] || ''
            let place = fullContent
            let content = v.활동내용 || ''

            // 기관명 키워드로 분리 (학교, 복지관, 센터, 회관, 병원 등으로 끝나는 부분까지가 기관명)
            const match = fullContent.match(/^(\([^)]+\).*?(?:학교|복지관|센터|회관|병원|도서관|박물관|미술관|체육관|관|원|단))\s*(.*)/)
            if (match) {
                place = match[1]  // "(학교)샘플고등학교" or "(학교)샘플 고등학교"
                content = match[2] || ''  // "봉사활동 소양교육"
            }

            return {
                grade: v.학년 || 1,
                dateOrPeriod: v['일자 또는 기간'] || v.일자 || v.기간 || '',
                place: place,
                content: content,
                hours: v.시간 || 0
            }
        })
    }

    // 5. 행동특성 및 종합의견 채우기
    if (data.character) {
        const gradeMap = { '1학년': 0, '2학년': 1, '3학년': 2 }
        Object.entries(data.character).forEach(([gradeName, opinion]) => {
            const idx = gradeMap[gradeName]
            if (idx !== undefined && behaviorData.value[idx]) {
                behaviorData.value[idx].opinion = opinion || ''
            }
        })
    }

    // 6. 교과 성적 채우기 (1학년, 2학년, 3학년)
    if (data.scores) {
        console.log('=== DEBUG: Scores data ===')
        console.log('Scores keys:', Object.keys(data.scores))
        console.log('1학년:', data.scores['1학년'])
        console.log('1학년 일반:', data.scores['1학년']?.일반)
        console.log('1학년 체육예술:', data.scores['1학년']?.체육예술)
        // 성적 배열을 프론트엔드 형식으로 변환
        const convertScoreItem = (subj) => {
            // 성취도비율 파싱 (예: "A(58.4) B(34.2) C(7.4)")
            let ratioA = '', ratioB = '', ratioC = ''
            if (subj.성취도비율) {
                const ratioMatch = subj.성취도비율.match(/A\(([^)]+)\)\s*B\(([^)]+)\)\s*C\(([^)]+)\)/)
                if (ratioMatch) {
                    ratioA = ratioMatch[1]
                    ratioB = ratioMatch[2]
                    ratioC = ratioMatch[3]
                }
            }

            return {
                semester: subj.학기 || 1,
                subject: subj.교과 || '교과',
                subjectName: subj.과목 || '',
                unit: subj.단위수 || '',
                rawScore: subj.원점수 || '',
                avgScore: subj.과목평균 || subj.평균 || '',
                stdDev: subj.표준편차 || '',
                achievement: subj.성취도 || '선택',
                numStudents: subj.수강자수 || '',
                rank: subj.석차등급 || subj.등급 || '',
                ratioA,
                ratioB,
                ratioC
            }
        }

        // 학년별 성적 처리 (새 구조: { 일반: [], 진로: [], 체육예술: [] })
        const processGradeScores = (gradeScores) => {
            if (!gradeScores) return { generalSubjects: [], careerSubjects: [], peArtsSubjects: [] }

            // 새 구조 감지 (객체 with 일반/진로/체육예술 keys)
            if (gradeScores.일반 || gradeScores.진로 || gradeScores.체육예술) {
                return {
                    generalSubjects: (gradeScores.일반 || []).map(convertScoreItem),
                    careerSubjects: (gradeScores.진로 || []).map(convertScoreItem),
                    peArtsSubjects: (gradeScores.체육예술 || []).map(convertScoreItem)
                }
            }

            // 기존 구조 (배열) 호환성 유지
            if (!Array.isArray(gradeScores)) return { generalSubjects: [], careerSubjects: [], peArtsSubjects: [] }

            const generalSubjects = []
            const careerSubjects = []
            const peArtsSubjects = []

            gradeScores.forEach(subj => {
                const subjectData = convertScoreItem(subj)

                // 과목 분류 (체육/예술 vs 진로선택 vs 일반선택)
                const category = (subj.교과 || '').toLowerCase()
                const subjectName = (subj.과목 || '').toLowerCase()
                if (category.includes('체육') || category.includes('예술') ||
                    subjectName.includes('체육') || subjectName.includes('음악') || subjectName.includes('미술') ||
                    subjectName.includes('운동') || subjectName.includes('스포츠')) {
                    peArtsSubjects.push(subjectData)
                } else if (subj.성취도비율) {
                    careerSubjects.push(subjectData)
                } else {
                    generalSubjects.push(subjectData)
                }
            })

            return { generalSubjects, careerSubjects, peArtsSubjects }
        }

        // 1학년 성적
        const grade1Scores = data.scores['1학년'] || data.scores['1']
        console.log('Grade1 scores input:', grade1Scores)
        const grade1 = processGradeScores(grade1Scores)
        console.log('Grade1 processed:', grade1)
        if (grade1.generalSubjects.length > 0) generalElectiveGrades.value = grade1.generalSubjects
        if (grade1.careerSubjects.length > 0) careerElectiveGrades.value = grade1.careerSubjects
        if (grade1.peArtsSubjects.length > 0) peArtsGrades.value = grade1.peArtsSubjects

        // 2학년 성적
        const grade2Scores = data.scores['2학년'] || data.scores['2']
        const grade2 = processGradeScores(grade2Scores)
        if (grade2.generalSubjects.length > 0) generalElectiveGrades2.value = grade2.generalSubjects
        if (grade2.careerSubjects.length > 0) careerElectiveGrades2.value = grade2.careerSubjects
        if (grade2.peArtsSubjects.length > 0) peArtsGrades2.value = grade2.peArtsSubjects

        // 3학년 성적
        const grade3Scores = data.scores['3학년'] || data.scores['3']
        const grade3 = processGradeScores(grade3Scores)
        if (grade3.generalSubjects.length > 0) generalElectiveGrades3.value = grade3.generalSubjects
        if (grade3.careerSubjects.length > 0) careerElectiveGrades3.value = grade3.careerSubjects
        if (grade3.peArtsSubjects.length > 0) peArtsGrades3.value = grade3.peArtsSubjects
    }

    // 7. 세부능력 및 특기사항 채우기 (1학년, 2학년, 3학년)
    if (data.ability) {
        const processAbility = (gradeAbility) => {
            if (!gradeAbility) return []
            const abilityList = []
            Object.entries(gradeAbility).forEach(([subjectName, detail]) => {
                if (typeof detail === 'string' && detail.trim()) {
                    abilityList.push({ subject: subjectName, detail })
                }
            })
            return abilityList
        }

        // 1학년 세부능력
        const grade1Ability = data.ability['1'] || data.ability['1학년']
        const ability1 = processAbility(grade1Ability)
        if (ability1.length > 0) generalElectiveDetails.value = ability1

        // 2학년 세부능력
        const grade2Ability = data.ability['2'] || data.ability['2학년']
        const ability2 = processAbility(grade2Ability)
        if (ability2.length > 0) generalElectiveDetails2.value = ability2

        // 3학년 세부능력
        const grade3Ability = data.ability['3'] || data.ability['3학년']
        const ability3 = processAbility(grade3Ability)
        if (ability3.length > 0) generalElectiveDetails3.value = ability3
    }

    // 모든 섹션 열기
    Object.keys(openSections.value).forEach(key => {
        openSections.value[key] = true
    })
}

const handleModalSave = async (result) => {
    console.log('Extracted data:', result)

    if (result.data) {
        fillFormWithExtractedData(result.data)

        // 폼에 채워진 후 서버에 저장
        await saveToServer()
    }

    isUploadModalOpen.value = false
}

/**
 * 현재 폼 데이터를 서버에 저장
 */
const saveToServer = async () => {
    try {
        const payload = {
            attendance: attendanceData.value,
            certificates: certificateData.value,
            awards: awardData.value,
            activities: creativeActivityData.value,
            volunteer: volunteerData.value,
            behavior: behaviorData.value,
            scores: {
                grade1: {
                    generalSubjects: generalElectiveGrades.value,
                    careerSubjects: careerElectiveGrades.value,
                    peArtsSubjects: peArtsGrades.value
                },
                grade2: {
                    generalSubjects: generalElectiveGrades2.value,
                    careerSubjects: careerElectiveGrades2.value,
                    peArtsSubjects: peArtsGrades2.value
                },
                grade3: {
                    generalSubjects: generalElectiveGrades3.value,
                    careerSubjects: careerElectiveGrades3.value,
                    peArtsSubjects: peArtsGrades3.value
                }
            },
            subjectDetails: {
                grade1: generalElectiveDetails.value,
                grade2: generalElectiveDetails2.value,
                grade3: generalElectiveDetails3.value
            },
            readingRecords: readingData.value.filter(r => r.bookTitle)
        }

        const response = await api.post('/student-profile/bulk-save', payload)
        if (response.data.success) {
            console.log('생활기록부가 저장되었습니다.')
            // 서버 저장 성공 시 localStorage 임시 데이터 삭제
            clearSection('studentRecord')
        }
    } catch (error) {
        console.error('저장 실패:', error)
    }
}

const handleModalError = (error) => {
    console.error('Upload error:', error)
}
</script>

<style scoped>
/* Modify Warning Banner */
.modify-warning-banner {
    width: 100%;
    margin-bottom: 20px;
}

.warning-info,
.warning-error {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 16px 20px;
    border-radius: 8px;
    font-size: 15px;
    line-height: 1.5;
}

.warning-info {
    background-color: #FFF8E6;
    border: 1px solid #FFD666;
    color: #7A5700;
}

.warning-error {
    background-color: #FFF1F0;
    border: 1px solid #FFA39E;
    color: #A8071A;
}

.warning-icon-emoji {
    font-size: 18px;
    flex-shrink: 0;
}

/* Warning Box */
.warning-box {
    display: none;
}

/* Action Buttons */
.action-buttons {
    display: flex;
    justify-content: flex-end;
    gap: 20px;
    width: 100%;
}

/* Content Sections */
.content-sections {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 50px;
}

/* Accordion Section */
.accordion-section {
    width: 100%;

    overflow: hidden;
}

.accordion-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-radius: 12px;
    padding: 24px 32px;
    background-color: #F4F4FE;
    cursor: pointer;
    transition: background-color 0.2s;
}

.accordion-title {
    color: #0F0F0F;
    font-size: 20px;
    font-weight: 600;
    line-height: 100%;
    letter-spacing: -0.8px;
    margin: 0;
}

.accordion-icon {
    width: 24px;
    height: 24px;
    transition: transform 0.3s;
}

.accordion-icon--open {
    transform: rotate(180deg);
}

.accordion-content {
    padding-top: 20px;
    background-color: #ffffff;
}

.subsection-divider {
    height: 32px;
}

/* Attendance Table */
.attendance-table {
    width: 100%;
    border-top: 2px solid #b1b5be;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.table-header-row {
    display: flex;
    width: 100%;
    min-height: 80px;
}

.table-header-cell {
    background-color: #f9f9f9;
    border-right: 1px solid #e8e8e8;
    border-bottom: 1px solid #e8e8e8;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px 20px;
    min-height: 60px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    text-align: center;
}

.table-header-cell:last-child {
    border-right: none;
}

.table-header-group {
    flex: 1;
    display: flex;
    flex-direction: column;
}

.table-header-cell-main {
    background-color: #f9f9f9;
    border-right: 1px solid #e8e8e8;
    border-bottom: 1px solid #e8e8e8;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px 20px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    text-align: center;
}

.table-header-subrow {
    display: flex;
    flex: 1;
}

.table-header-subcell {
    flex: 1;
    background-color: #f9f9f9;
    border-right: 1px solid #e8e8e8;
    border-bottom: 1px solid #e8e8e8;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px 20px;
    height: 40px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    text-align: center;
}

.table-header-subcell:last-child {
    border-right: 1px solid #e8e8e8;
}

.table-data-row {
    display: flex;
    width: 100%;
    border-bottom: 1px solid #e8e8e8;
    padding: 10px 0;
}

.table-input-cell {
    display: flex;
    align-items: center;
    padding: 0px 10px;
}

.table-input-group {
    flex: 1;
    display: flex;
    gap: 10px;
    padding: 0 10px;
}

.table-input,
.table-select {
    width: 100%;
    height: 52px;
    background-color: #ffffff;
    border: 1px solid #e0e0e0;
    border-radius: 6px;
    padding: 16px 20px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 500;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
}

.table-input::placeholder {
    color: #8a8a8a;
}

.table-textarea {
    width: 100%;
    min-height: 104px;
    background-color: #ffffff;
    border: 1px solid #e0e0e0;
    border-radius: 6px;
    padding: 16px 20px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 500;
    font-size: 18px;
    line-height: 1.5;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
    resize: vertical;
}

.table-textarea::placeholder {
    color: #8a8a8a;
}

/* Disabled 상태 스타일 */
.table-input:disabled,
.table-select:disabled,
.table-textarea:disabled {
    background-color: #f5f5f5;
    color: #666666;
    cursor: not-allowed;
}

.table-select {
    appearance: none;
    background-image: url('@/assets/icons/dropdown.svg');
    background-repeat: no-repeat;
    background-position: right 16px center;
    background-size: 20px;
    padding-right: 46px;
}

/* Creative Activity Table */
.creative-activity-table {
    width: 100%;
    border-top: 2px solid #b1b5be;
    display: flex;
    flex-direction: column;
}

.table-header-row-creative {
    display: flex;
    width: 100%;
}

.table-header-row-creative .table-header-cell {
    background-color: #f9f9f9;
    border-right: 1px solid #e8e8e8;
    border-bottom: 1px solid #e8e8e8;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px 20px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    text-align: center;
}

.table-header-row-creative .table-header-cell:last-child {
    border-right: none;
}

.creative-activity-data-row {
    display: flex;
    width: 100%;
}

.activity-grade-cell {
    width: 101px;
    background-color: #ffffff;
    border-right: 1px solid #e8e8e8;
    border-bottom: 1px solid #e8e8e8;
    padding: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    align-self: stretch;
}

.activity-content {
    flex: 1;
    display: flex;
    flex-direction: column;
}

.activity-row {
    display: flex;
    width: 100%;
    min-height: 0;
}

.activity-row:not(:last-child) .activity-type {
    border-bottom: 1px solid #e8e8e8;
}

.activity-row:not(:last-child) .activity-time {
    border-bottom: 1px solid #e8e8e8;
}

.activity-row:not(:last-child) .activity-detail {
    border-bottom: 1px solid #e8e8e8;
}

.activity-type {
    width: 160px;
    padding: 10px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.5;
    letter-spacing: -0.64px;
    color: #0f0f0f;
    display: flex;
    align-items: center;
    justify-content: center;
    border-right: 1px solid #e8e8e8;
    background-color: #ffffff;
}

.activity-time {
    width: 160px;
    padding: 10px;
    border-right: 1px solid #e8e8e8;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #ffffff;
}

.activity-detail {
    flex: 1;
    padding: 10px;
    display: flex;
    align-items: center;
    background-color: #ffffff;
}

.activity-row:last-child .activity-detail {
    border-bottom: 1px solid #e8e8e8;
}

.activity-row:last-child .activity-type {
    border-bottom: 1px solid #e8e8e8;
}

.activity-row:last-child .activity-time {
    border-bottom: 1px solid #e8e8e8;
}

.activity-detail-group {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.activity-divider {
    display: none;
}

/* Volunteer Table */
.volunteer-table {
    width: 100%;
    border-top: 2px solid #b1b5be;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.volunteer-header-row {
    display: flex;
    width: 100%;
}

.volunteer-header-row .table-header-cell {
    background-color: #f9f9f9;
    border-right: 1px solid #e8e8e8;
    border-bottom: 1px solid #e8e8e8;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px 20px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    text-align: center;
}

.volunteer-header-row .table-header-cell:last-child {
    border-right: none;
}

.volunteer-data-row {
    display: flex;
    width: 100%;
    border-bottom: 1px solid #e8e8e8;
    padding: 10px 0;
}

.volunteer-data-row .table-input-cell {
    padding: 0 10px;
}

/* Subject Tables */
.subject-table-wrapper {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.subject-grade-table {
    width: 100%;
    border-top: 2px solid #b1b5be;
    display: flex;
    flex-direction: column;
}

.subject-header-row {
    display: flex;
    width: 100%;
    min-height: 60px;
}

.subject-header-cell {
    padding: 16px 20px;
    border-right: 1px solid #e8e8e8;
    border-bottom: 1px solid #e8e8e8;
    background-color: #f9f9f9;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
}

.subject-header-cell:last-child {
    border-right: none;
}

.achievement-distribution-header {
    display: flex;
    flex-direction: column;
}

.achievement-distribution-title {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 40px;
    padding: 16px 20px;
    background-color: #f9f9f9;
    border-bottom: 1px solid #e8e8e8;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    text-align: center;
}

.achievement-distribution-subheader {
    display: flex;
    height: 40px;
}

.achievement-distribution-subheader .subject-header-cell {
    padding: 15px 20px 16px 20px;
    height: 40px;
    min-height: auto;
    border-bottom: 1px solid #e8e8e8;
}

.achievement-distribution-subheader .subject-header-cell:last-child {
    border-right: none;
}


.subject-data-row {
    display: flex;
    width: 100%;
    padding: 10px 0;
}

.subject-data-row .table-input-cell {
    padding: 0 10px;
}

.subject-sum-row {
    display: flex;
    align-items: stretch;
    min-height: 72px;
    border-bottom: 1px solid #e8e8e8;
    border-top: 1px solid #e8e8e8;
}

.sum-label {
    background-color: #f9f9f9;
    padding: 16px 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.5;
    letter-spacing: -0.64px;
    color: #0f0f0f;
}

.sum-value {
    background-color: #ffffff;
    padding: 16px 20px;
    display: flex;
    align-items: center;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.5;
    letter-spacing: -0.64px;
}

/* Subject Detail Table */
.subject-detail-table {
    width: 100%;
    border-top: 2px solid #b1b5be;
    display: flex;
    flex-direction: column;
}

.detail-header-row {
    display: flex;
    width: 100%;
    min-height: 60px;
}

.detail-header-cell {
    padding: 16px 20px;
    border-right: 1px solid #e8e8e8;
    border-bottom: 1px solid #e8e8e8;
    background-color: #f9f9f9;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
}

.detail-header-cell:last-child {
    flex: 1;
    border-right: none;
    min-width: 0;
}

.detail-data-row {
    display: flex;
    width: 100%;
    border-bottom: 1px solid #e8e8e8;
    padding: 10px 0;
}

.detail-data-row .table-input-cell {
    display: flex;
    align-items: center;
    padding: 0 10px;
}

.detail-data-row .table-input-cell:last-child {
    flex: 1;
    align-items: stretch;
}

/* Certificate Table */
.certificate-table {
    width: 100%;
    border-top: 2px solid #b1b5be;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.simple-table-header {
    display: flex;
    width: 100%;
    min-height: 60px;
}

.simple-table-cell {
    flex: 1;
    background-color: #f9f9f9;
    border-right: 1px solid #e8e8e8;
    border-bottom: 1px solid #e8e8e8;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px 20px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    text-align: center;
}

.simple-table-cell:last-child {
    border-right: none;
}

.simple-table-row {
    display: flex;
    width: 100%;
    border-bottom: 1px solid #e8e8e8;
    padding: 10px 0;
}

.simple-table-row .table-input-cell {
    flex: 1;
    padding: 0 10px;
}

/* Behavior Table */
.behavior-table {
    width: 100%;
    border-top: 2px solid #b1b5be;
    display: flex;
    flex-direction: column;
}

.behavior-header-row {
    display: flex;
    width: 100%;
    min-height: 60px;
}

.behavior-header-cell {
    padding: 16px 20px;
    border-right: 1px solid #e8e8e8;
    border-bottom: 1px solid #e8e8e8;
    background-color: #f9f9f9;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
}

.behavior-header-cell:last-child {
    border-right: none;
}

.behavior-data-row {
    display: flex;
    width: 100%;
    border-bottom: 1px solid #e8e8e8;
}

.behavior-input-cell {
    display: flex;
    align-items: center;
    padding: 10px;
}

/* Navigation Buttons */
.navigation-buttons {
    width: 100%;
    display: flex;
    justify-content: flex-end;
    padding-top: 20px;
    gap: 16px;
}

.nav-button {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border-radius: 8px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1;
    letter-spacing: -0.96px;
    cursor: pointer;
    transition: all 0.2s;
}

.nav-button--primary {
    background-color: #1144ff;
    border: 1px solid #1144ff;
    color: #ffffff;
}

.nav-button--primary:hover {
    background-color: #0d35cc;
}

.nav-button--secondary {
    background-color: #ffffff;
    border: 1px solid #1144ff;
    color: #1144ff;
}

.nav-button--secondary:hover {
    background-color: #f4f6ff;
}

.nav-icon {
    width: 24px;
    height: 24px;
}

/* Desktop: Hide Mobile Forms */
.attendance-form-mobile,
.certificate-form-mobile,
.creative-activity-form-mobile,
.volunteer-form-mobile,
.general-elective-form-mobile,
.career-elective-form-mobile,
.pe-arts-form-mobile,
.behavior-form-mobile {
    display: none;
}

/* Mobile Responsive */
@media (max-width: 768px) {
    /* Warning Box - Show on Mobile */
    .warning-box {
        width: 100%;
        background-color: #fff3f3;
        border: 1px solid #f3dbdb;
        border-radius: 8px;
        padding: 16px;
        display: flex;
        gap: 8px;
        align-items: flex-start;
    }

    .warning-icon {
        width: 18px;
        height: 18px;
        flex-shrink: 0;
        align-self: center;
        filter: invert(42%) sepia(72%) saturate(4842%) hue-rotate(337deg) brightness(97%) contrast(91%);
    }

    .warning-text {
        font-family: 'Pretendard', sans-serif;
        font-weight: 500;
        font-size: 15px;
        font-style: normal;
        line-height: 150%;
        letter-spacing: -0.6px;
        color: #e85555;
    }

    /* Action Buttons - Hidden on Mobile */
    .action-buttons {
        display: none;
    }

    /* Content Sections */
    .content-sections {
        gap: 30px;
    }

    /* Accordion Section */
    .accordion-header {
        padding: 30px 20px;
        border-radius: 20px;
    }

    .accordion-title {
        font-size: 20px;
        letter-spacing: -0.8px;
    }

    .accordion-icon {
        width: 32px;
        height: 32px;
    }

    .accordion-content {
        padding-top: 16px;
    }

    /* Common Input Styles */
    .table-input,
    .table-select {
        height: 44px;
        padding: 12px 16px;
        font-size: 16px;
        letter-spacing: -0.64px;
    }

    .table-textarea {
        min-height: 88px;
        padding: 12px 16px;
        font-size: 16px;
        letter-spacing: -0.64px;
        line-height: 1.4;
    }

    /* Hide PC Tables on Mobile */
    .attendance-pc,
    .certificate-pc,
    .creative-activity-pc,
    .volunteer-pc,
    .general-elective-pc,
    .career-elective-pc,
    .pe-arts-pc,
    .behavior-pc {
        display: none;
    }

    .form-row {
        display: flex;
        align-items: flex-start;
        padding: 10px 0;
        width: 100%;
    }

    .form-label {
        width: 100px;
        padding: 16px 0;
        font-family: 'Pretendard', sans-serif;
        font-weight: 600;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: left;
        flex-shrink: 0;
    }

    .form-input-wrapper-select {
        flex: 1 0 0;
        max-width: 270px;
        min-width: 0;
    }

    .form-input-wrapper-fixed {
        flex: 1 0 0;
        max-width: 270px;
        min-width: 0;
    }

    .form-input-wrapper-wide {
        flex: 1 0 0;
        min-width: 0;
    }

    .form-input-wrapper-small {
        width: 120px;
        flex-shrink: 0;
    }

    .form-select-mobile {
        width: 100%;
        height: 52px;
        background-color: #ffffff;
        border: 1px solid #1144ff;
        border-radius: 6px;
        padding: 16px 20px 16px 16px;
        font-family: 'Pretendard', sans-serif;
        font-weight: 500;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.2);
        appearance: none;
        background-image: url('@/assets/icons/dropdown.svg');
        background-repeat: no-repeat;
        background-position: right 16px center;
        background-size: 20px;
    }

    .form-input-mobile {
        width: 100%;
        height: 52px;
        background-color: #ffffff;
        border: 1px solid #e0e0e0;
        border-radius: 6px;
        padding: 16px 20px;
        font-family: 'Pretendard', sans-serif;
        font-weight: 500;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
        text-align: left;
    }

    .form-input-mobile[type="number"] {
        text-align: center;
    }

    .form-input-mobile::placeholder {
        color: #8a8a8a;
    }

    .form-section-title {
        padding: 20px 0;
        border-bottom: 1px solid #e8e8e8;
        font-family: 'Pretendard', sans-serif;
        font-weight: 600;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
    }

    /* Certificate - PC 테이블 숨기고 모바일 폼 표시 */
    .certificate-pc {
        display: none;
    }

    .certificate-form-mobile {
        display: none;
    }

    .form-label-cert {
        width: 120px;
        padding: 16px 0;
        font-family: 'Pretendard', sans-serif;
        font-weight: 600;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: left;
        flex-shrink: 0;
    }

    .form-input-wrapper-cert {
        flex: 1 0 0;
        min-width: 0;
    }

    /* Creative Activity - PC 테이블 숨기고 모바일 폼 표시 */
    .creative-activity-pc {
        display: none;
    }

    .creative-activity-form-mobile {
        display: flex;
        flex-direction: column;
        width: 100%;
        gap: 0;
    }

    .form-label-creative {
        width: 120px;
        padding: 16px 0;
        font-family: 'Pretendard', sans-serif;
        font-weight: 500;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #1e2124;
        text-align: left;
        flex-shrink: 0;
    }

    .form-input-wrapper-creative {
        flex: 1 0 0;
        min-width: 0;
    }

    .form-textarea-mobile {
        width: 100%;
        height: 104px;
        background-color: #ffffff;
        border: 1px solid #e0e0e0;
        border-radius: 6px;
        padding: 16px 20px;
        font-family: 'Pretendard', sans-serif;
        font-weight: 500;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
        resize: none;
    }

    .form-textarea-mobile::placeholder {
        color: #8a8a8a;
    }

    /* Volunteer - PC 테이블 숨기고 모바일 폼 표시 */
    .volunteer-pc {
        display: none;
    }

    .volunteer-form-mobile {
        display: flex;
        flex-direction: column;
        width: 100%;
        gap: 0;
        border-top: 2px solid #b1b5be;
    }

    .form-label-volunteer {
        width: 100px;
        padding: 16px 0;
        font-family: 'Pretendard', sans-serif;
        font-weight: 600;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: left;
        flex-shrink: 0;
        white-space: nowrap;
    }

    .form-row-full {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        padding: 10px 0;
        width: 100%;
    }

    .form-input-wrapper-volunteer-full {
        width: 100%;
        padding: 0 10px;
    }

    .form-textarea-volunteer {
        width: 100%;
        height: 110px;
        background-color: #ffffff;
        border: 1px solid #e0e0e0;
        border-radius: 6px;
        padding: 16px 20px;
        font-family: 'Pretendard', sans-serif;
        font-weight: 500;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
        resize: none;
    }

    .form-textarea-volunteer::placeholder {
        color: #8a8a8a;
    }

    /* General Elective - PC 테이블 숨기고 모바일 폼 표시 */
    .general-elective-pc {
        display: none;
    }

    .general-elective-form-mobile {
        display: flex;
        flex-direction: column;
        width: 100%;
        gap: 0;
        border-top: 2px solid #b1b5be;
    }

    /* Career Elective - PC 테이블 숨기고 모바일 폼 표시 */
    .career-elective-pc {
        display: none;
    }

    .career-elective-form-mobile {
        display: flex;
        flex-direction: column;
        width: 100%;
        gap: 0;
        border-top: 2px solid #b1b5be;
    }

    /* PE Arts - PC 테이블 숨기고 모바일 폼 표시 */
    .pe-arts-pc {
        display: none;
    }

    .pe-arts-form-mobile {
        display: flex;
        flex-direction: column;
        width: 100%;
        gap: 0;
        border-top: 2px solid #b1b5be;
    }

    /* Behavior - PC 테이블 숨기고 모바일 폼 표시 */
    .behavior-pc {
        display: none;
    }

    .behavior-form-mobile {
        display: flex;
        flex-direction: column;
        width: 100%;
        gap: 0;
        border-top: 2px solid #b1b5be;
    }

    /* Subject Forms - Common Styles */
    .form-label-subject {
        width: 120px;
        padding: 16px 0;
        font-family: 'Pretendard', sans-serif;
        font-weight: 600;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: left;
        flex-shrink: 0;
        display: flex;
        align-items: flex-start;
        gap: 4px;
    }

    .form-label-subject-full {
        padding: 16px 0;
        font-family: 'Pretendard', sans-serif;
        font-weight: 600;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: left;
        width: 100%;
    }

    .form-value-wrapper {
        flex: 1 0 0;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: center;
        align-self: stretch;
    }

    .form-value {
        font-family: 'Pretendard', sans-serif;
        font-weight: 500;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: center;
    }

    .required-mark {
        color: #1144ff;
        font-family: 'Pretendard', sans-serif;
        font-weight: 600;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
    }

    .form-input-wrapper-subject-select {
        width: 153px;
        flex-shrink: 0;
    }

    .form-input-wrapper-subject {
        flex: 1 0 0;
        min-width: 0;
    }

    .form-input-wrapper-subject-full {
        width: 100%;
        padding: 0 10px;
    }

    .form-textarea-subject {
        width: 100%;
        height: 110px;
        background-color: #ffffff;
        border: 1px solid #e0e0e0;
        border-radius: 6px;
        padding: 16px 20px;
        font-family: 'Pretendard', sans-serif;
        font-weight: 500;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
        resize: none;
    }

    .form-textarea-subject::placeholder {
        color: #8a8a8a;
    }

    .form-detail-section-title {
        padding: 20px 0;
        border-bottom: 1px solid #e8e8e8;
        font-family: 'Pretendard', sans-serif;
        font-weight: 600;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
    }

    .form-detail-row {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        padding: 10px 0;
        width: 100%;
    }

    .form-detail-label {
        padding: 16px 0;
        font-family: 'Pretendard', sans-serif;
        font-weight: 600;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        width: 100%;
    }

    .form-detail-input-wrapper {
        width: 100%;
        display: flex;
        flex-direction: column;
        justify-content: center;
    }

    /* Behavior Form Specific */
    .form-label-behavior {
        width: 100px;
        padding: 16px 0;
        font-family: 'Pretendard', sans-serif;
        font-weight: 600;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: left;
        flex-shrink: 0;
        display: flex;
        align-items: flex-start;
        gap: 4px;
    }

    .form-input-wrapper-behavior-select {
        width: 153px;
        flex-shrink: 0;
    }

    .form-input-wrapper-behavior-full {
        width: 100%;
        padding: 0 10px;
    }

    .form-textarea-behavior {
        width: 100%;
        height: 110px;
        background-color: #ffffff;
        border: 1px solid #e0e0e0;
        border-radius: 6px;
        padding: 16px 20px;
        font-family: 'Pretendard', sans-serif;
        font-weight: 500;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
        resize: none;
    }

    .form-textarea-behavior::placeholder {
        color: #8a8a8a;
    }
}
</style>
