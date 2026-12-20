<template>
    <div class="page-wrapper">
        <div class="page-container">
            <!-- Back Button (읽기 전용 모드일 때) -->
            <button v-if="isReadOnly" class="btn-back" @click="goBack">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M15 19L8 12L15 5" stroke="#0F0F0F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                학생 관리로 돌아가기
            </button>

            <!-- Page Header -->
            <div class="page-header">
                <h1 class="page-title">{{ isReadOnly ? `${userProfile.name} 학생 생활기록부` : '생활기록부' }}</h1>
                <p class="page-desc" v-if="!isReadOnly">정부 24 연동 · 업로드 · 수동 입력으로 생활기록부를 관리하세요.</p>
            </div>

            <!-- Profile Section -->
            <div v-if="!loading" class="profile-section">
                <div class="profile-left">
                    <div class="profile-avatar">
                        <img :src="userProfile.profileImage || defaultAvatar" alt="프로필" />
                    </div>
                    <div class="profile-info-group">
                        <div class="profile-name-group">
                            <h3 class="profile-name">{{ userProfile.name }}</h3>
                            <img src="@/assets/icons/icon-edit.svg" alt="수정" class="profile-arrow-icon" @click="goToProfileEdit" />
                        </div>
                        <div class="profile-label">{{ userProfile.role }}</div>
                    </div>
                    <div class="profile-school-info">
                        <span class="school-item">{{ userProfile.school?.name }}</span>
                        <span class="separator"></span>
                        <span class="school-item">{{ userProfile.school?.type }}</span>
                        <span class="separator"></span>
                        <span class="school-item">{{ userProfile.entryYear }}년 입학</span>
                        <span class="separator"></span>
                        <span class="school-item">{{ userProfile.grade }}학년</span>
                    </div>
                </div>
                <div v-if="!isReadOnly" class="profile-actions">
                    <button class="profile-button profile-button--primary" @click="handleUpload">
                        <img src="@/assets/icons/icon-upload.svg" alt="" class="profile-button-icon" />
                        <span>업로드하기</span>
                    </button>
                    <button class="profile-button" :class="isEditing ? 'profile-button--primary' : 'profile-button--secondary'" @click="handleEdit">
                        <img v-if="isEditing" src="@/assets/icons/icon-checkbox-white.svg" alt="" class="profile-button-icon" />
                        <img v-else src="@/assets/icons/icon-edit-black.svg" alt="" class="profile-button-icon" />
                        <span>{{ isEditing ? '저장하기' : '수정하기' }}</span>
                    </button>
                </div>
            </div>

            <!-- Warning Message (학생 본인만 표시) -->
            <div v-if="!isReadOnly" class="warning-box">
                <img src="@/assets/icons/alert-circle.svg" alt="!" class="warning-icon" />
                <div class="warning-text">
                    <p>유료분석은 생활기록부·성적 통합 '수정 1회'만 가능합니다.</p>
                    <p>이후에는 무료 버전만 제공되며, 유료 리포트를 원하실 경우 이용권을 추가 결제해야 합니다. 입력 내용은 신중히 확인해 주세요.</p>
                </div>
            </div>

            <div class="content-sections" :class="{ 'content-sections--readonly': isReadOnly }">
                <!-- STEP 1: 출결 상황, 자격증 -->
                <div class="step-section">
                    <div class="step-header">
                        <div class="step-header-left">
                            <span class="step-badge">STEP 1</span>
                            <h3 class="step-title">출결 상황, 자격증 및 취득상황</h3>
                        </div>
                        <!-- <img src="@/assets/icons/arrow-down.svg" alt="" class="step-toggle-icon" /> -->
                    </div>
                </div>

                <!-- 성적(출결상황) -->
                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">성적</h4>
                    </div>

                    <!-- 출결 테이블 -->
                    <div class="attendance-table">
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

                        <!-- 테이블 데이터 행 (학년별) -->
                        <div v-for="(att, idx) in attendanceData" :key="idx" class="table-data-row">
                            <div class="table-input-cell" style="width: 101px;">
                                <select v-model="att.grade" class="table-select" :disabled="!isEditing">
                                    <option :value="1">1</option>
                                    <option :value="2">2</option>
                                    <option :value="3">3</option>
                                </select>
                            </div>
                            <div class="table-input-cell" style="width: 160px;">
                                <input v-model="att.attendanceDays" type="text" class="table-input" :disabled="!isEditing" placeholder="수업일수" />
                            </div>
                            <div class="table-input-group">
                                <input v-model.number="att.absenceDaysDisease" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                                <input v-model.number="att.absenceDaysUnauthorized" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                                <input v-model.number="att.absenceDaysEtc" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                            </div>
                            <div class="table-input-group">
                                <input v-model.number="att.tardinessDisease" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                                <input v-model.number="att.tardinessUnauthorized" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                                <input v-model.number="att.tardinessEtc" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                            </div>
                            <div class="table-input-group">
                                <input v-model.number="att.earlyLeaveDisease" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                                <input v-model.number="att.earlyLeaveUnauthorized" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                                <input v-model.number="att.earlyLeaveEtc" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                            </div>
                            <div class="table-input-group">
                                <input v-model.number="att.absenceDuringClassDisease" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                                <input v-model.number="att.absenceDuringClassUnauthorized" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                                <input v-model.number="att.absenceDuringClassEtc" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                            </div>
                            <div class="table-input-cell" style="width: 200px;">
                                <input v-model="att.attendanceNote" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 자격증 및 인증 취득사항 -->
                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">자격증 및 인증 취득사항</h4>
                        <div class="subsection-info">
                            <img src="@/assets/icons/alert-circle.svg" alt="!" class="info-icon" />
                            <span class="info-text">2022학년도 대입부터 진로희망사항은 반영되지 않습니다.</span>
                        </div>
                    </div>

                    <!-- 자격증 테이블 -->
                    <div class="certificate-table">
                        <!-- 테이블 헤더 -->
                        <div class="simple-table-header">
                            <div class="simple-table-cell">구분</div>
                            <div class="simple-table-cell">명칭 또는 종류</div>
                            <div class="simple-table-cell">번호 또는 내용</div>
                            <div class="simple-table-cell">취득년월일</div>
                            <div class="simple-table-cell">발급기관</div>
                        </div>

                        <!-- 테이블 데이터 행 -->
                        <div v-for="(cert, index) in certifications" :key="index" class="simple-table-row">
                            <div class="table-input-cell">
                                <input v-model="cert.certificationType" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                            </div>
                            <div class="table-input-cell">
                                <input v-model="cert.certificationName" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                            </div>
                            <div class="table-input-cell">
                                <input v-model="cert.certificationNumber" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                            </div>
                            <div class="table-input-cell">
                                <input v-model="cert.acquisitionDate" type="text" class="table-input" :disabled="!isEditing" placeholder="YYYY. MM. DD" />
                            </div>
                            <div class="table-input-cell">
                                <input v-model="cert.issuingOrganization" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 수상경력 -->
                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">수상경력</h4>
                    </div>

                    <!-- 수상경력 테이블 -->
                    <div class="certificate-table">
                        <!-- 테이블 헤더 -->
                        <div class="simple-table-header">
                            <div class="simple-table-cell" style="width: 60px;">학년</div>
                            <div class="simple-table-cell" style="width: 60px;">학기</div>
                            <div class="simple-table-cell" style="flex: 1;">수상명</div>
                            <div class="simple-table-cell" style="width: 80px;">등급(위)</div>
                            <div class="simple-table-cell" style="width: 110px;">수상연월일</div>
                            <div class="simple-table-cell" style="width: 120px;">수여기관</div>
                            <div class="simple-table-cell" style="width: 100px;">참가대상</div>
                        </div>

                        <!-- 테이블 데이터 행 -->
                        <div v-for="(award, index) in awards" :key="index" class="simple-table-row">
                            <div class="table-input-cell" style="width: 60px;">
                                <select v-model="award.year" class="table-select" :disabled="!isEditing">
                                    <option :value="null">선택</option>
                                    <option :value="1">1</option>
                                    <option :value="2">2</option>
                                    <option :value="3">3</option>
                                </select>
                            </div>
                            <div class="table-input-cell" style="width: 60px;">
                                <select v-model="award.semester" class="table-select" :disabled="!isEditing">
                                    <option :value="null">선택</option>
                                    <option :value="1">1</option>
                                    <option :value="2">2</option>
                                </select>
                            </div>
                            <div class="table-input-cell" style="flex: 1;">
                                <input v-model="award.awardName" type="text" class="table-input" :disabled="!isEditing" placeholder="수상명 입력" />
                            </div>
                            <div class="table-input-cell" style="width: 80px;">
                                <input v-model="award.awardGrade" type="text" class="table-input" :disabled="!isEditing" placeholder="등급" />
                            </div>
                            <div class="table-input-cell" style="width: 110px;">
                                <input v-model="award.awardDate" type="text" class="table-input" :disabled="!isEditing" placeholder="YYYY.MM.DD" />
                            </div>
                            <div class="table-input-cell" style="width: 120px;">
                                <input v-model="award.awardingOrganization" type="text" class="table-input" :disabled="!isEditing" placeholder="수여기관" />
                            </div>
                            <div class="table-input-cell" style="width: 100px;">
                                <input v-model="award.participants" type="text" class="table-input" :disabled="!isEditing" placeholder="참가대상" />
                            </div>
                        </div>
                    </div>

                    <!-- 행 추가 버튼 -->
                    <div v-if="isEditing" class="add-row-button-wrapper">
                        <button type="button" class="add-row-button" @click="addAwardRow">+ 행 추가</button>
                    </div>
                </div>

                <!-- 독서활동상황 (데이터 있을 때만 표시 - 2024 대입부터 미반영) -->
                <div v-if="hasReadingData" class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">독서활동상황</h4>
                    </div>

                    <!-- 독서활동 테이블 -->
                    <div class="certificate-table">
                        <!-- 테이블 헤더 -->
                        <div class="simple-table-header">
                            <div class="simple-table-cell" style="width: 80px;">학년</div>
                            <div class="simple-table-cell" style="flex: 1;">도서명</div>
                            <div class="simple-table-cell" style="width: 200px;">저자</div>
                        </div>

                        <!-- 테이블 데이터 행 -->
                        <div v-for="(reading, index) in readingRecords" :key="index" class="simple-table-row">
                            <div class="table-input-cell" style="width: 80px;">
                                <select v-model="reading.year" class="table-select" :disabled="!isEditing">
                                    <option :value="1">1</option>
                                    <option :value="2">2</option>
                                    <option :value="3">3</option>
                                </select>
                            </div>
                            <div class="table-input-cell" style="flex: 1;">
                                <input v-model="reading.bookTitle" type="text" class="table-input" :disabled="!isEditing" placeholder="도서명 입력" />
                            </div>
                            <div class="table-input-cell" style="width: 200px;">
                                <input v-model="reading.author" type="text" class="table-input" :disabled="!isEditing" placeholder="저자 입력" />
                            </div>
                        </div>
                    </div>

                    <!-- 행 추가 버튼 -->
                    <div v-if="isEditing" class="add-row-button-wrapper">
                        <button type="button" class="add-row-button" @click="addReadingRow">+ 행 추가</button>
                    </div>
                </div>

                <!-- STEP 2: 창의적 체험활동 상황 -->
                <div class="step-section">
                    <div class="step-header">
                        <div class="step-header-left">
                            <span class="step-badge">STEP 2</span>
                            <h3 class="step-title">창의적 체험 활동 상황</h3>
                        </div>
                    </div>
                </div>

                <!-- 창의적체험활동상황 -->
                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">창의적체험활동상황</h4>
                        <div class="subsection-info">
                            <img src="@/assets/icons/alert-circle.svg" alt="!" class="info-icon" />
                            <span class="info-text">2022학년도 대입부터 봉사활동 특기사항은 반영되지 않습니다.</span>
                        </div>
                    </div>

                    <!-- 창의적체험활동 테이블 -->
                    <div class="creative-activity-table">
                        <!-- 테이블 헤더 -->
                        <div class="table-header-row-creative">
                            <div class="table-header-cell" style="width: 101px;">학년</div>
                            <div class="table-header-cell" style="width: 160px;">영역</div>
                            <div class="table-header-cell" style="width: 160px;">시간</div>
                            <div class="table-header-cell" style="flex: 1;">특기사항</div>
                        </div>

                        <!-- 테이블 데이터 행 (1,2,3학년) -->
                        <div v-for="(activity, index) in creativeActivities" :key="index" class="creative-activity-data-row">
                            <div class="activity-grade-cell">
                                <span class="grade-display">{{ activity.grade }}</span>
                            </div>

                            <div class="activity-content">
                                <!-- 자율활동 -->
                                <div class="activity-row">
                                    <div class="activity-type">자율활동</div>
                                    <div class="activity-time">
                                        <input v-model.number="activity.autonomous.hours" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                                    </div>
                                    <div class="activity-detail">
                                        <textarea v-model="activity.autonomous.content" class="table-textarea" :disabled="!isEditing" placeholder="입력"></textarea>
                                    </div>
                                </div>

                                <div class="activity-divider"></div>

                                <!-- 동아리활동 -->
                                <div class="activity-row">
                                    <div class="activity-type">동아리활동</div>
                                    <div class="activity-time">
                                        <input v-model.number="activity.club.hours" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                                    </div>
                                    <div class="activity-detail">
                                        <div class="activity-detail-group">
                                            <textarea v-model="activity.club.content" class="table-textarea" :disabled="!isEditing" placeholder="입력"></textarea>
                                            <input v-model="activity.club.extra" type="text" class="table-input" :disabled="!isEditing"
                                                placeholder="재학생만 입력 - 자율동아리, 스포츠클럽 등 입력 혹은 공란" />
                                        </div>
                                    </div>
                                </div>

                                <!-- 진로활동 -->
                                <div class="activity-row">
                                    <div class="activity-type">진로활동</div>
                                    <div class="activity-time">
                                        <input v-model.number="activity.career.hours" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                                    </div>
                                    <div class="activity-detail">
                                        <div class="activity-detail-group">
                                            <textarea v-model="activity.career.content" class="table-textarea" :disabled="!isEditing" placeholder="입력"></textarea>
                                            <input v-model="activity.career.extra" type="text" class="table-input" :disabled="!isEditing" placeholder="재학생만 입력 - 희망 분야 입력" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 봉사활동 실적 -->
                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">봉사활동 실적</h4>
                        <div class="subsection-info">
                            <img src="@/assets/icons/alert-circle.svg" alt="!" class="info-icon" />
                            <span class="info-text">개인봉사활동 실적은 대입에 반영되지 않으나, 학교교육계획에 따라 교사가 지도한 실적('(학교)'로 등록)은 대입에
                                반영됩니다.</span>
                        </div>
                    </div>

                    <!-- 봉사활동 테이블 -->
                    <div class="volunteer-table">
                        <!-- 테이블 헤더 -->
                        <div class="volunteer-header-row">
                            <div class="table-header-cell" style="width: 101px;">학년</div>
                            <div class="table-header-cell" style="width: 200px;">일자 또는 기간</div>
                            <div class="table-header-cell" style="flex: 1;">장소 또는 주관기관명</div>
                            <div class="table-header-cell" style="flex: 1;">활동 내용</div>
                            <div class="table-header-cell" style="width: 120px;">시간</div>
                        </div>

                        <!-- 테이블 데이터 행 -->
                        <div v-for="(vol, index) in volunteerActivities" :key="index" class="volunteer-data-row">
                            <div class="table-input-cell" style="width: 101px;">
                                <select v-model="vol.grade" class="table-select" :disabled="!isEditing">
                                    <option :value="1">1</option>
                                    <option :value="2">2</option>
                                    <option :value="3">3</option>
                                </select>
                            </div>
                            <div class="table-input-cell" style="width: 200px;">
                                <input v-model="vol.period" type="text" class="table-input" :disabled="!isEditing" placeholder="YYYY. MM. DD" />
                            </div>
                            <div class="table-input-cell" style="flex: 1;">
                                <input v-model="vol.organization" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                            </div>
                            <div class="table-input-cell" style="flex: 1;">
                                <input v-model="vol.content" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                            </div>
                            <div class="table-input-cell" style="width: 120px;">
                                <input v-model.number="vol.hours" type="number" class="table-input" :disabled="!isEditing" placeholder="0" />
                            </div>
                        </div>
                    </div>
                </div>

                <!-- STEP 3: 교과학습발달상황 -->
                <div class="step-section">
                    <div class="step-header">
                        <div class="step-header-left">
                            <span class="step-badge">STEP 3</span>
                            <h3 class="step-title">교과학습발달상황</h3>
                        </div>
                    </div>
                </div>

                <!-- 1학년 일반선택과목 -->
                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">1학년 일반선택과목</h4>
                    </div>

                    <div class="subject-table-wrapper">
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
                            <div v-for="(subject, index) in generalSubjects" :key="index" class="subject-data-row">
                                <div class="table-input-cell" style="width: 120px;">
                                    <select v-model="subject.semester" class="table-select" :disabled="!isEditing">
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="width: 148px;">
                                    <input v-model="subject.subjectDivision" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 148px;">
                                    <input v-model="subject.subjectName" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.credits" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.rawScore" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.subjectAverage" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.standardDeviation" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <select v-model="subject.achievementLevel" class="table-select" :disabled="!isEditing">
                                        <option value="">선택</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                        <option value="D">D</option>
                                        <option value="E">E</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.totalStudents" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.classRank" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 이수단위합계 행 -->
                            <div class="subject-sum-row">
                                <div class="sum-label" style="width: 267px;">이수단위합계</div>
                                <div class="sum-value" style="flex: 1;">{{ generalCreditsTotal }}</div>
                            </div>
                        </div>

                        <!-- 세부능력 및 특기사항 테이블 -->
                        <div class="subject-detail-table">
                            <div class="detail-header-row">
                                <div class="detail-header-cell" style="width: 267px;">과목</div>
                                <div class="detail-header-cell">세부능력 및 특기사항</div>
                            </div>
                            <div v-for="(perf, index) in generalPerformances" :key="index" class="detail-data-row">
                                <div class="table-input-cell" style="width: 267px;">
                                    <input v-model="perf.subject" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell">
                                    <textarea v-model="perf.performanceDetails" class="table-textarea" :disabled="!isEditing" placeholder="입력"></textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">1학년 진로선택과목</h4>
                    </div>

                    <div class="subject-table-wrapper">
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
                            <div v-for="(subject, index) in careerSubjects" :key="index" class="subject-data-row">
                                <div class="table-input-cell" style="width: 120px;">
                                    <select v-model="subject.semester" class="table-select" :disabled="!isEditing">
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="width: 148px;">
                                    <input v-model="subject.subjectDivision" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 148px;">
                                    <input v-model="subject.subjectName" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.credits" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.rawScore" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.subjectAverage" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <select v-model="subject.achievementLevel" class="table-select" :disabled="!isEditing">
                                        <option value="">선택</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                        <option value="D">D</option>
                                        <option value="E">E</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.totalStudents" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 80px;">
                                    <input v-model="subject.distributionA" type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 80px;">
                                    <input v-model="subject.distributionB" type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 80px;">
                                    <input v-model="subject.distributionC" type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" />
                                </div>
                            </div>

                            <!-- 이수단위합계 행 -->
                            <div class="subject-sum-row">
                                <div class="sum-label" style="width: 267px;">이수단위합계</div>
                                <div class="sum-value" style="flex: 1;">{{ careerCreditsTotal }}</div>
                            </div>
                        </div>

                        <!-- 세부능력 및 특기사항 테이블 -->
                        <div class="subject-detail-table">
                            <div class="detail-header-row">
                                <div class="detail-header-cell" style="width: 176px;">과목</div>
                                <div class="detail-header-cell">세부능력 및 특기사항</div>
                            </div>
                            <div v-for="(perf, index) in careerPerformances" :key="index" class="detail-data-row">
                                <div class="table-input-cell" style="width: 176px;">
                                    <input v-model="perf.subject" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell">
                                    <textarea v-model="perf.performanceDetails" class="table-textarea" :disabled="!isEditing" placeholder="입력"></textarea>
                                </div>
                            </div>
                        </div>


                    </div>
                </div>

                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">1학년 체육ㆍ예술 과목</h4>
                    </div>

                    <div class="subject-table-wrapper">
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
                            <div v-for="(subject, index) in peArtSubjects" :key="index" class="subject-data-row">
                                <div class="table-input-cell" style="width: 120px;">
                                    <select v-model="subject.semester" class="table-select" :disabled="!isEditing">
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.subjectDivision" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.subjectName" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.credits" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <select v-model="subject.achievementLevel" class="table-select" :disabled="!isEditing">
                                        <option value="">선택</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                        <option value="D">D</option>
                                        <option value="E">E</option>
                                    </select>
                                </div>
                            </div>

                            <!-- 이수단위합계 행 -->
                            <div class="subject-sum-row">
                                <div class="sum-label" style="width: 297px;">이수단위합계</div>
                                <div class="sum-value" style="flex: 1;">{{ peArtCreditsTotal }}</div>
                            </div>
                        </div>

                        <!-- 세부능력 및 특기사항 테이블 -->
                        <div class="subject-detail-table">
                            <div class="detail-header-row">
                                <div class="detail-header-cell" style="width: 176px;">과목</div>
                                <div class="detail-header-cell">세부능력 및 특기사항</div>
                            </div>
                            <div v-for="(perf, index) in peArtPerformances" :key="index" class="detail-data-row">
                                <div class="table-input-cell" style="width: 176px;">
                                    <input v-model="perf.subject" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell">
                                    <textarea v-model="perf.performanceDetails" class="table-textarea" :disabled="!isEditing" placeholder="입력"></textarea>
                                </div>
                            </div>
                        </div>


                    </div>
                </div>

                <!-- 2학년 일반선택과목 -->
                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">2학년 일반선택과목</h4>
                    </div>

                    <div class="subject-table-wrapper">
                        <div class="subject-grade-table">
                            <div class="subject-header-row">
                                <div class="subject-header-cell required" style="width: 120px;">학기*</div>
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
                            <div v-for="(subject, index) in generalSubjects2" :key="index" class="subject-data-row">
                                <div class="table-input-cell" style="width: 120px;">
                                    <select v-model="subject.semester" class="table-select" :disabled="!isEditing">
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="width: 148px;">
                                    <input v-model="subject.subjectDivision" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 148px;">
                                    <input v-model="subject.subjectName" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.credits" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.rawScore" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.subjectAverage" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.standardDeviation" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <select v-model="subject.achievementLevel" class="table-select" :disabled="!isEditing">
                                        <option value="">선택</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                        <option value="D">D</option>
                                        <option value="E">E</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.totalStudents" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.classRank" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                            </div>
                            <div class="subject-sum-row">
                                <div class="sum-label" style="width: 267px;">이수단위합계</div>
                                <div class="sum-value" style="flex: 1;">{{ generalCreditsTotal2 }}</div>
                            </div>
                        </div>
                        <div class="subject-detail-table">
                            <div class="detail-header-row">
                                <div class="detail-header-cell" style="width: 267px;">과목</div>
                                <div class="detail-header-cell">세부능력 및 특기사항</div>
                            </div>
                            <div v-for="(perf, index) in generalPerformances2" :key="index" class="detail-data-row">
                                <div class="table-input-cell" style="width: 267px;">
                                    <input v-model="perf.subject" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell">
                                    <textarea v-model="perf.performanceDetails" class="table-textarea" :disabled="!isEditing" placeholder="입력"></textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 2학년 진로선택과목 -->
                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">2학년 진로선택과목</h4>
                    </div>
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
                            <div v-for="(subject, index) in careerSubjects2" :key="index" class="subject-data-row">
                                <div class="table-input-cell" style="width: 120px;">
                                    <select v-model="subject.semester" class="table-select" :disabled="!isEditing">
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="width: 148px;">
                                    <input v-model="subject.subjectDivision" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 148px;">
                                    <input v-model="subject.subjectName" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.credits" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.rawScore" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.subjectAverage" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <select v-model="subject.achievementLevel" class="table-select" :disabled="!isEditing">
                                        <option value="">선택</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                        <option value="D">D</option>
                                        <option value="E">E</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.totalStudents" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 80px;">
                                    <input v-model="subject.distributionA" type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 80px;">
                                    <input v-model="subject.distributionB" type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 80px;">
                                    <input v-model="subject.distributionC" type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" />
                                </div>
                            </div>
                            <div class="subject-sum-row">
                                <div class="sum-label" style="width: 267px;">이수단위합계</div>
                                <div class="sum-value" style="flex: 1;">{{ careerCreditsTotal2 }}</div>
                            </div>
                        </div>
                        <div class="subject-detail-table">
                            <div class="detail-header-row">
                                <div class="detail-header-cell" style="width: 176px;">과목</div>
                                <div class="detail-header-cell">세부능력 및 특기사항</div>
                            </div>
                            <div v-for="(perf, index) in careerPerformances2" :key="index" class="detail-data-row">
                                <div class="table-input-cell" style="width: 176px;">
                                    <input v-model="perf.subject" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell">
                                    <textarea v-model="perf.performanceDetails" class="table-textarea" :disabled="!isEditing" placeholder="입력"></textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 2학년 체육ㆍ예술 과목 -->
                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">2학년 체육ㆍ예술 과목</h4>
                    </div>
                    <div class="subject-table-wrapper">
                        <div class="subject-grade-table">
                            <div class="subject-header-row">
                                <div class="subject-header-cell required" style="width: 120px;">학기*</div>
                                <div class="subject-header-cell required" style="flex: 1;">교과*</div>
                                <div class="subject-header-cell required" style="flex: 1;">과목*</div>
                                <div class="subject-header-cell required" style="flex: 1;">단위수*</div>
                                <div class="subject-header-cell required" style="flex: 1;">성취도*</div>
                            </div>
                            <div v-for="(subject, index) in peArtSubjects2" :key="index" class="subject-data-row">
                                <div class="table-input-cell" style="width: 120px;">
                                    <select v-model="subject.semester" class="table-select" :disabled="!isEditing">
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.subjectDivision" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.subjectName" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.credits" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <select v-model="subject.achievementLevel" class="table-select" :disabled="!isEditing">
                                        <option value="">선택</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                        <option value="D">D</option>
                                        <option value="E">E</option>
                                    </select>
                                </div>
                            </div>
                            <div class="subject-sum-row">
                                <div class="sum-label" style="width: 297px;">이수단위합계</div>
                                <div class="sum-value" style="flex: 1;">{{ peArtCreditsTotal2 }}</div>
                            </div>
                        </div>
                        <div class="subject-detail-table">
                            <div class="detail-header-row">
                                <div class="detail-header-cell" style="width: 176px;">과목</div>
                                <div class="detail-header-cell">세부능력 및 특기사항</div>
                            </div>
                            <div v-for="(perf, index) in peArtPerformances2" :key="index" class="detail-data-row">
                                <div class="table-input-cell" style="width: 176px;">
                                    <input v-model="perf.subject" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell">
                                    <textarea v-model="perf.performanceDetails" class="table-textarea" :disabled="!isEditing" placeholder="입력"></textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 3학년 일반선택과목 -->
                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">3학년 일반선택과목</h4>
                    </div>

                    <div class="subject-table-wrapper">
                        <div class="subject-grade-table">
                            <div class="subject-header-row">
                                <div class="subject-header-cell required" style="width: 120px;">학기*</div>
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
                            <div v-for="(subject, index) in generalSubjects3" :key="index" class="subject-data-row">
                                <div class="table-input-cell" style="width: 120px;">
                                    <select v-model="subject.semester" class="table-select" :disabled="!isEditing">
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="width: 148px;">
                                    <input v-model="subject.subjectDivision" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 148px;">
                                    <input v-model="subject.subjectName" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.credits" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.rawScore" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.subjectAverage" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.standardDeviation" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <select v-model="subject.achievementLevel" class="table-select" :disabled="!isEditing">
                                        <option value="">선택</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                        <option value="D">D</option>
                                        <option value="E">E</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.totalStudents" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.classRank" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                            </div>
                            <div class="subject-sum-row">
                                <div class="sum-label" style="width: 267px;">이수단위합계</div>
                                <div class="sum-value" style="flex: 1;">{{ generalCreditsTotal3 }}</div>
                            </div>
                        </div>
                        <div class="subject-detail-table">
                            <div class="detail-header-row">
                                <div class="detail-header-cell" style="width: 267px;">과목</div>
                                <div class="detail-header-cell">세부능력 및 특기사항</div>
                            </div>
                            <div v-for="(perf, index) in generalPerformances3" :key="index" class="detail-data-row">
                                <div class="table-input-cell" style="width: 267px;">
                                    <input v-model="perf.subject" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell">
                                    <textarea v-model="perf.performanceDetails" class="table-textarea" :disabled="!isEditing" placeholder="입력"></textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 3학년 진로선택과목 -->
                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">3학년 진로선택과목</h4>
                    </div>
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
                            <div v-for="(subject, index) in careerSubjects3" :key="index" class="subject-data-row">
                                <div class="table-input-cell" style="width: 120px;">
                                    <select v-model="subject.semester" class="table-select" :disabled="!isEditing">
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="width: 148px;">
                                    <input v-model="subject.subjectDivision" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 148px;">
                                    <input v-model="subject.subjectName" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.credits" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.rawScore" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.subjectAverage" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <select v-model="subject.achievementLevel" class="table-select" :disabled="!isEditing">
                                        <option value="">선택</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                        <option value="D">D</option>
                                        <option value="E">E</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.totalStudents" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 80px;">
                                    <input v-model="subject.distributionA" type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 80px;">
                                    <input v-model="subject.distributionB" type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="width: 80px;">
                                    <input v-model="subject.distributionC" type="text" class="table-input" :disabled="!isEditing" style="padding: 16px 0; text-align: center;" placeholder="입력" />
                                </div>
                            </div>
                            <div class="subject-sum-row">
                                <div class="sum-label" style="width: 267px;">이수단위합계</div>
                                <div class="sum-value" style="flex: 1;">{{ careerCreditsTotal3 }}</div>
                            </div>
                        </div>
                        <div class="subject-detail-table">
                            <div class="detail-header-row">
                                <div class="detail-header-cell" style="width: 176px;">과목</div>
                                <div class="detail-header-cell">세부능력 및 특기사항</div>
                            </div>
                            <div v-for="(perf, index) in careerPerformances3" :key="index" class="detail-data-row">
                                <div class="table-input-cell" style="width: 176px;">
                                    <input v-model="perf.subject" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell">
                                    <textarea v-model="perf.performanceDetails" class="table-textarea" :disabled="!isEditing" placeholder="입력"></textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 3학년 체육ㆍ예술 과목 -->
                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">3학년 체육ㆍ예술 과목</h4>
                    </div>
                    <div class="subject-table-wrapper">
                        <div class="subject-grade-table">
                            <div class="subject-header-row">
                                <div class="subject-header-cell required" style="width: 120px;">학기*</div>
                                <div class="subject-header-cell required" style="flex: 1;">교과*</div>
                                <div class="subject-header-cell required" style="flex: 1;">과목*</div>
                                <div class="subject-header-cell required" style="flex: 1;">단위수*</div>
                                <div class="subject-header-cell required" style="flex: 1;">성취도*</div>
                            </div>
                            <div v-for="(subject, index) in peArtSubjects3" :key="index" class="subject-data-row">
                                <div class="table-input-cell" style="width: 120px;">
                                    <select v-model="subject.semester" class="table-select" :disabled="!isEditing">
                                        <option :value="1">1</option>
                                        <option :value="2">2</option>
                                    </select>
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.subjectDivision" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.subjectName" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <input v-model="subject.credits" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell" style="flex: 1;">
                                    <select v-model="subject.achievementLevel" class="table-select" :disabled="!isEditing">
                                        <option value="">선택</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                        <option value="D">D</option>
                                        <option value="E">E</option>
                                    </select>
                                </div>
                            </div>
                            <div class="subject-sum-row">
                                <div class="sum-label" style="width: 297px;">이수단위합계</div>
                                <div class="sum-value" style="flex: 1;">{{ peArtCreditsTotal3 }}</div>
                            </div>
                        </div>
                        <div class="subject-detail-table">
                            <div class="detail-header-row">
                                <div class="detail-header-cell" style="width: 176px;">과목</div>
                                <div class="detail-header-cell">세부능력 및 특기사항</div>
                            </div>
                            <div v-for="(perf, index) in peArtPerformances3" :key="index" class="detail-data-row">
                                <div class="table-input-cell" style="width: 176px;">
                                    <input v-model="perf.subject" type="text" class="table-input" :disabled="!isEditing" placeholder="입력" />
                                </div>
                                <div class="table-input-cell">
                                    <textarea v-model="perf.performanceDetails" class="table-textarea" :disabled="!isEditing" placeholder="입력"></textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- STEP 4: 행동특성 및 종합의견 -->
                <div class="step-section">
                    <div class="step-header">
                        <div class="step-header-left">
                            <span class="step-badge">STEP 4</span>
                            <h3 class="step-title">행동특성 및 종합의견</h3>
                        </div>
                    </div>
                </div>

                <!-- 행동 특성 및 종합 의견 -->
                <div class="subsection">
                    <div class="subsection-header">
                        <h4 class="subsection-title">행동 특성 및 종합 의견</h4>
                    </div>

                    <div class="behavior-table">
                        <!-- 테이블 헤더 -->
                        <div class="behavior-header-row">
                            <div class="behavior-header-cell" style="width: 176px;">학년*</div>
                            <div class="behavior-header-cell" style="flex: 1;">행동특성 및 종합의견</div>
                        </div>

                        <!-- 테이블 데이터 행 -->
                        <div v-for="(note, index) in behaviorNotes" :key="index" class="behavior-data-row">
                            <div class="behavior-input-cell" style="width: 176px;">
                                <select v-model="note.grade" class="table-select" :disabled="!isEditing">
                                    <option :value="1">1</option>
                                    <option :value="2">2</option>
                                    <option :value="3">3</option>
                                </select>
                            </div>
                            <div class="behavior-input-cell" style="flex: 1;">
                                <textarea v-model="note.content" class="table-textarea" :disabled="!isEditing" placeholder="입력"></textarea>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 네비게이션 버튼 (학생 본인만 표시) -->
                <div v-if="!isReadOnly" class="navigation-buttons">
                    <Button
                        padding="10px 18px 10px 15px"
                        :fontSize="24"
                        fontWeight="600"
                        backgroundColor="#FFFFFF"
                        borderStyle="solid"
                        borderWidth="1px"
                        borderColor="#1144FF"
                        borderRadius="8px"
                        iconPosition="left"
                        iconType="arrow"
                        :gap="8"
                        @click="goToPrevious"
                    >
                        이전으로
                    </Button>
                    <Button
                    padding="10px 18px 10px 15px"
                        :fontSize="24"
                        fontWeight="600"
                        backgroundColor="#FFFFFF"
                        borderStyle="solid"
                        borderWidth="1px"
                        borderColor="#1144FF"
                        borderRadius="8px"
                        iconPosition="right"
                        iconType="arrow"
                        :gap="8"
                        @click="goToNext"
                    >
                        다음으로
                    </Button>
                </div>
            </div>
        </div>
    </div>

    <!-- 업로드 모달 -->
    <RecordUploadModal
        :isOpen="isUploadModalOpen"
        @close="closeUploadModal"
        @save="handleUploadSave"
    />
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Button from '@/components/common/Button.vue'
import RecordUploadModal from '@/components/modal/RecordUploadModal.vue'
import api from '@/utils/api'
import { formatRole } from '@/utils/format'

const router = useRouter()
const route = useRoute()
const loading = ref(true)
const saving = ref(false)
const isUploadModalOpen = ref(false)
const isEditing = ref(false)

// 다른 학생의 데이터를 보는 경우 (강사/학원용)
const viewingStudentId = computed(() => route.params.studentId || route.query.studentId)
const isReadOnly = computed(() => !!viewingStudentId.value)
const viewerRole = ref('') // instructor or academy

// 기본 아바타 이미지
const defaultAvatar = new URL('@/assets/placeholder.svg', import.meta.url).href

// 사용자 프로필 데이터
const userProfile = ref({
    name: '',
    role: '학생',
    profileImage: null,
    school: {
        name: '',
        type: ''
    },
    entryYear: '',
    grade: '1'
})

// 출결 상황 데이터 (학년별 배열)
const attendanceData = ref([
    {
        grade: 1,
        attendanceDays: '',
        absenceDaysDisease: 0,
        absenceDaysUnauthorized: 0,
        absenceDaysEtc: 0,
        tardinessDisease: 0,
        tardinessUnauthorized: 0,
        tardinessEtc: 0,
        earlyLeaveDisease: 0,
        earlyLeaveUnauthorized: 0,
        earlyLeaveEtc: 0,
        absenceDuringClassDisease: 0,
        absenceDuringClassUnauthorized: 0,
        absenceDuringClassEtc: 0,
        attendanceNote: ''
    },
    {
        grade: 2,
        attendanceDays: '',
        absenceDaysDisease: 0,
        absenceDaysUnauthorized: 0,
        absenceDaysEtc: 0,
        tardinessDisease: 0,
        tardinessUnauthorized: 0,
        tardinessEtc: 0,
        earlyLeaveDisease: 0,
        earlyLeaveUnauthorized: 0,
        earlyLeaveEtc: 0,
        absenceDuringClassDisease: 0,
        absenceDuringClassUnauthorized: 0,
        absenceDuringClassEtc: 0,
        attendanceNote: ''
    },
    {
        grade: 3,
        attendanceDays: '',
        absenceDaysDisease: 0,
        absenceDaysUnauthorized: 0,
        absenceDaysEtc: 0,
        tardinessDisease: 0,
        tardinessUnauthorized: 0,
        tardinessEtc: 0,
        earlyLeaveDisease: 0,
        earlyLeaveUnauthorized: 0,
        earlyLeaveEtc: 0,
        absenceDuringClassDisease: 0,
        absenceDuringClassUnauthorized: 0,
        absenceDuringClassEtc: 0,
        attendanceNote: ''
    }
])

// 자격증 데이터
const certifications = ref([{
    certificationType: '',
    certificationName: '',
    certificationNumber: '',
    acquisitionDate: '',
    issuingOrganization: ''
}])

// 수상경력 데이터
const awards = ref([{
    year: null,
    semester: null,
    awardName: '',
    awardGrade: '',
    awardDate: '',
    awardingOrganization: '',
    participants: ''
}])

// 독서활동 데이터 (2024 대입부터 미반영 - 데이터 있을 때만 표시)
const readingRecords = ref([])

// 행 추가 함수
const addAwardRow = () => {
    awards.value.push({
        year: null,
        semester: null,
        awardName: '',
        awardGrade: '',
        awardDate: '',
        awardingOrganization: '',
        participants: ''
    })
}

const addReadingRow = () => {
    readingRecords.value.push({ year: 1, bookTitle: '', author: '' })
}

// 독서활동 데이터 유무 (데이터 있을 때만 섹션 표시)
const hasReadingData = computed(() => {
    return readingRecords.value.some(r => r.bookTitle && r.bookTitle.trim() !== '')
})

// 창의적 체험활동 데이터 (1,2,3학년)
const creativeActivities = ref([
    { grade: 1, autonomous: { hours: 0, content: '' }, club: { hours: 0, content: '', extra: '' }, career: { hours: 0, content: '', extra: '' } },
    { grade: 2, autonomous: { hours: 0, content: '' }, club: { hours: 0, content: '', extra: '' }, career: { hours: 0, content: '', extra: '' } },
    { grade: 3, autonomous: { hours: 0, content: '' }, club: { hours: 0, content: '', extra: '' }, career: { hours: 0, content: '', extra: '' } }
])

// 봉사활동 데이터
const volunteerActivities = ref([{
    grade: 1,
    period: '',
    organization: '',
    content: '',
    hours: 0
}])

// 1학년 일반선택과목 성적
const generalSubjects = ref([{
    semester: 1,
    subjectDivision: '',
    subjectName: '',
    credits: '',
    rawScore: '',
    subjectAverage: '',
    standardDeviation: '',
    achievementLevel: '',
    totalStudents: '',
    classRank: ''
}])

// 1학년 일반선택과목 세부능력특기사항
const generalPerformances = ref([{
    subject: '',
    performanceDetails: ''
}])

// 1학년 진로선택과목 성적
const careerSubjects = ref([{
    semester: 1,
    subjectDivision: '',
    subjectName: '',
    credits: '',
    rawScore: '',
    subjectAverage: '',
    achievementLevel: '',
    totalStudents: '',
    distributionA: '',
    distributionB: '',
    distributionC: ''
}])

// 1학년 진로선택과목 세부능력특기사항
const careerPerformances = ref([{
    subject: '',
    performanceDetails: ''
}])

// 1학년 체육예술과목 성적
const peArtSubjects = ref([{
    semester: 1,
    subjectDivision: '',
    subjectName: '',
    credits: '',
    achievementLevel: ''
}])

// 1학년 체육예술과목 세부능력특기사항
const peArtPerformances = ref([{
    subject: '',
    performanceDetails: ''
}])

// 2학년 일반선택과목 성적
const generalSubjects2 = ref([{
    semester: 1,
    subjectDivision: '',
    subjectName: '',
    credits: '',
    rawScore: '',
    subjectAverage: '',
    standardDeviation: '',
    achievementLevel: '',
    totalStudents: '',
    classRank: ''
}])

// 2학년 일반선택과목 세부능력특기사항
const generalPerformances2 = ref([{
    subject: '',
    performanceDetails: ''
}])

// 2학년 진로선택과목 성적
const careerSubjects2 = ref([{
    semester: 1,
    subjectDivision: '',
    subjectName: '',
    credits: '',
    rawScore: '',
    subjectAverage: '',
    achievementLevel: '',
    totalStudents: '',
    distributionA: '',
    distributionB: '',
    distributionC: ''
}])

// 2학년 진로선택과목 세부능력특기사항
const careerPerformances2 = ref([{
    subject: '',
    performanceDetails: ''
}])

// 2학년 체육예술과목 성적
const peArtSubjects2 = ref([{
    semester: 1,
    subjectDivision: '',
    subjectName: '',
    credits: '',
    achievementLevel: ''
}])

// 2학년 체육예술과목 세부능력특기사항
const peArtPerformances2 = ref([{
    subject: '',
    performanceDetails: ''
}])

// 3학년 일반선택과목 성적
const generalSubjects3 = ref([{
    semester: 1,
    subjectDivision: '',
    subjectName: '',
    credits: '',
    rawScore: '',
    subjectAverage: '',
    standardDeviation: '',
    achievementLevel: '',
    totalStudents: '',
    classRank: ''
}])

// 3학년 일반선택과목 세부능력특기사항
const generalPerformances3 = ref([{
    subject: '',
    performanceDetails: ''
}])

// 3학년 진로선택과목 성적
const careerSubjects3 = ref([{
    semester: 1,
    subjectDivision: '',
    subjectName: '',
    credits: '',
    rawScore: '',
    subjectAverage: '',
    achievementLevel: '',
    totalStudents: '',
    distributionA: '',
    distributionB: '',
    distributionC: ''
}])

// 3학년 진로선택과목 세부능력특기사항
const careerPerformances3 = ref([{
    subject: '',
    performanceDetails: ''
}])

// 3학년 체육예술과목 성적
const peArtSubjects3 = ref([{
    semester: 1,
    subjectDivision: '',
    subjectName: '',
    credits: '',
    achievementLevel: ''
}])

// 3학년 체육예술과목 세부능력특기사항
const peArtPerformances3 = ref([{
    subject: '',
    performanceDetails: ''
}])

// 행동특성 및 종합의견 (1,2,3학년)
const behaviorNotes = ref([
    { grade: 1, content: '' },
    { grade: 2, content: '' },
    { grade: 3, content: '' }
])

// 이수단위 합계 계산 (1학년)
const generalCreditsTotal = computed(() => {
    return generalSubjects.value.reduce((sum, s) => sum + (parseFloat(s.credits) || 0), 0)
})

const careerCreditsTotal = computed(() => {
    return careerSubjects.value.reduce((sum, s) => sum + (parseFloat(s.credits) || 0), 0)
})

const peArtCreditsTotal = computed(() => {
    return peArtSubjects.value.reduce((sum, s) => sum + (parseFloat(s.credits) || 0), 0)
})

// 이수단위 합계 계산 (2학년)
const generalCreditsTotal2 = computed(() => {
    return generalSubjects2.value.reduce((sum, s) => sum + (parseFloat(s.credits) || 0), 0)
})

const careerCreditsTotal2 = computed(() => {
    return careerSubjects2.value.reduce((sum, s) => sum + (parseFloat(s.credits) || 0), 0)
})

const peArtCreditsTotal2 = computed(() => {
    return peArtSubjects2.value.reduce((sum, s) => sum + (parseFloat(s.credits) || 0), 0)
})

// 이수단위 합계 계산 (3학년)
const generalCreditsTotal3 = computed(() => {
    return generalSubjects3.value.reduce((sum, s) => sum + (parseFloat(s.credits) || 0), 0)
})

const careerCreditsTotal3 = computed(() => {
    return careerSubjects3.value.reduce((sum, s) => sum + (parseFloat(s.credits) || 0), 0)
})

const peArtCreditsTotal3 = computed(() => {
    return peArtSubjects3.value.reduce((sum, s) => sum + (parseFloat(s.credits) || 0), 0)
})

// 프로필 조회
const fetchProfile = async () => {
    try {
        // 강사/학원이 학생 데이터를 보는 경우
        if (viewingStudentId.value) {
            // viewerRole 확인
            const storedUser = localStorage.getItem('user')
            if (storedUser) {
                const user = JSON.parse(storedUser)
                viewerRole.value = user.role
            }

            // 강사용 또는 학원용 API 호출
            let endpoint = ''
            if (viewerRole.value === 'instructor') {
                endpoint = `/instructors/me/students/${viewingStudentId.value}/records`
            } else if (viewerRole.value === 'academy') {
                endpoint = `/academy/students/${viewingStudentId.value}/records`
            }

            if (endpoint) {
                const response = await api.get(endpoint)
                if (response.data.success) {
                    const student = response.data.data.student
                    userProfile.value = {
                        name: student?.name || '',
                        role: '학생',
                        profileImage: student?.profileImage,
                        school: {
                            name: student?.schoolName || '',
                            type: student?.schoolType || ''
                        },
                        entryYear: student?.admissionYear || '',
                        grade: student?.grade ? String(student.grade) : '1'
                    }
                }
            }
            return
        }

        // 학생 본인이 자신의 데이터를 보는 경우
        const response = await api.get('/student-profile')
        if (response.data.success) {
            const { user, student } = response.data.data
            userProfile.value = {
                name: user.name || user.nickname || '',
                role: formatRole(user.role),
                profileImage: user.profileImageUrl,
                school: {
                    name: student?.schoolName || '',
                    type: student?.schoolType || ''
                },
                entryYear: student?.admissionYear || '',
                grade: student?.grade ? String(student.grade) : '1'
            }
        }
    } catch (err) {
        console.error('프로필 조회 실패:', err)
    }
}

// 생활기록부 조회
const fetchRecords = async () => {
    try {
        // 강사/학원이 학생 데이터를 보는 경우 - 이미 fetchProfile에서 데이터를 가져옴
        if (viewingStudentId.value) {
            let endpoint = ''
            if (viewerRole.value === 'instructor') {
                endpoint = `/instructors/me/students/${viewingStudentId.value}/records`
            } else if (viewerRole.value === 'academy') {
                endpoint = `/academy/students/${viewingStudentId.value}/records`
            }

            if (endpoint) {
                const response = await api.get(endpoint)
                if (response.data.success) {
                    const data = response.data.data
                    // 강사/학원 API는 performances를 사용, student-profile API는 subjectPerformances를 사용
                    mapRecordsData(data.records || [], data.activities || [], data.certifications || [], data.awards || [], data.readingRecords || [], data.subjectPerformances || data.performances || [])
                }
            }
            return
        }

        const response = await api.get('/student-profile/records')
        if (response.data.success) {
            const { records, activities, certifications: certs, awards: awardsList, readingRecords: readingList, subjectPerformances } = response.data.data
            mapRecordsData(records, activities, certs, awardsList, readingList, subjectPerformances)
        }
    } catch (err) {
        console.error('생활기록부 조회 실패:', err)
    }
}

// 생활기록부 데이터 매핑 헬퍼 함수
const mapRecordsData = (records, activities, certs, awardsList, readingList, subjectPerformances) => {
    // 출결 데이터 매핑 (학년별)
    if (records && records.length > 0) {
        records.forEach(record => {
            const gradeIndex = (record.year || 1) - 1
            if (gradeIndex >= 0 && gradeIndex < 3 && attendanceData.value[gradeIndex]) {
                attendanceData.value[gradeIndex] = {
                    grade: record.year || gradeIndex + 1,
                    attendanceDays: record.attendanceDays || '',
                    absenceDaysDisease: record.absenceDaysDisease || 0,
                    absenceDaysUnauthorized: record.absenceDaysUnauthorized || 0,
                    absenceDaysEtc: record.absenceDaysEtc || 0,
                    tardinessDisease: record.tardinessDisease || 0,
                    tardinessUnauthorized: record.tardinessUnauthorized || 0,
                    tardinessEtc: record.tardinessEtc || 0,
                    earlyLeaveDisease: record.earlyLeaveDisease || 0,
                    earlyLeaveUnauthorized: record.earlyLeaveUnauthorized || 0,
                    earlyLeaveEtc: record.earlyLeaveEtc || 0,
                    absenceDuringClassDisease: record.absenceDuringClassDisease || 0,
                    absenceDuringClassUnauthorized: record.absenceDuringClassUnauthorized || 0,
                    absenceDuringClassEtc: record.absenceDuringClassEtc || 0,
                    attendanceNote: record.attendanceNote || ''
                }
            }
        })

        // 행동특성 데이터 매핑 (모든 학년)
        const behaviorByGrade = { 1: '', 2: '', 3: '' }
        records.forEach(record => {
            if (record.teacherComment && record.year) {
                behaviorByGrade[record.year] = record.teacherComment
            }
        })
        behaviorNotes.value = [
            { grade: 1, content: behaviorByGrade[1] },
            { grade: 2, content: behaviorByGrade[2] },
            { grade: 3, content: behaviorByGrade[3] }
        ]
    }

    // 자격증 데이터 매핑
    if (certs && certs.length > 0) {
        certifications.value = certs.map(c => ({
            certificationType: c.certificationType || '',
            certificationName: c.certificationName || '',
            certificationNumber: c.certificationNumber || '',
            acquisitionDate: c.acquisitionDate ? c.acquisitionDate.split('T')[0] : '',
            issuingOrganization: c.issuingOrganization || ''
        }))
    }

    // 수상경력 데이터 매핑
    if (awardsList && awardsList.length > 0) {
        awards.value = awardsList.map(a => ({
            year: a.year || null,
            semester: a.semester || null,
            awardName: a.awardName || '',
            awardGrade: a.awardGrade || '',
            awardDate: a.awardDate ? a.awardDate.split('T')[0] : '',
            awardingOrganization: a.awardingOrganization || '',
            participants: a.participants || ''
        }))
    }

    // 독서활동 데이터 매핑
    if (readingList && readingList.length > 0) {
        readingRecords.value = readingList.map(r => ({
            year: r.year || 1,
            bookTitle: r.bookTitle || '',
            author: r.author || ''
        }))
    }

    // 활동 데이터 매핑
    if (activities && activities.length > 0) {
        // 봉사활동 데이터 수집용 임시 배열
        const volunteerList = []

        activities.forEach(act => {
            const gradeIndex = (act.year || 1) - 1
            if (act.activityType === 'autonomous' && gradeIndex >= 0 && gradeIndex < 3) {
                creativeActivities.value[gradeIndex].autonomous = {
                    hours: act.activityHours || 0,
                    content: act.activityContent || ''
                }
            } else if (act.activityType === 'club' && gradeIndex >= 0 && gradeIndex < 3) {
                creativeActivities.value[gradeIndex].club = {
                    hours: act.activityHours || 0,
                    content: act.activityContent || '',
                    extra: act.activityName || ''
                }
            } else if (act.activityType === 'career' && gradeIndex >= 0 && gradeIndex < 3) {
                creativeActivities.value[gradeIndex].career = {
                    hours: act.activityHours || 0,
                    content: act.activityContent || '',
                    extra: act.activityName || ''
                }
            } else if (act.activityType === 'volunteer') {
                volunteerList.push({
                    grade: act.year || 1,
                    period: act.activityPeriod || '',
                    organization: act.activityContent || '', // activityContent에 장소 정보 저장됨
                    content: act.activityName || '',         // activityName에 활동내용 저장됨
                    hours: act.activityHours || 0
                })
            }
        })

        // 봉사활동 데이터가 있으면 배열 교체
        if (volunteerList.length > 0) {
            volunteerActivities.value = volunteerList
        }
    }

    // 세부능력 및 특기사항 매핑
    if (subjectPerformances && subjectPerformances.length > 0) {
        // 학년별, 카테고리별로 분류
        const perfByGradeCategory = {
            1: { general: [], career: [], arts: [] },
            2: { general: [], career: [], arts: [] },
            3: { general: [], career: [], arts: [] }
        }

        subjectPerformances.forEach(perf => {
            const year = perf.year || 1
            const category = perf.subjectCategory || 'general'
            if (perfByGradeCategory[year] && perfByGradeCategory[year][category]) {
                perfByGradeCategory[year][category].push({
                    subject: perf.subject || '',
                    performanceDetails: perf.performanceDetails || ''
                })
            }
        })

        // 1학년 세특
        if (perfByGradeCategory[1].general.length > 0) generalPerformances.value = perfByGradeCategory[1].general
        if (perfByGradeCategory[1].career.length > 0) careerPerformances.value = perfByGradeCategory[1].career
        if (perfByGradeCategory[1].arts.length > 0) peArtPerformances.value = perfByGradeCategory[1].arts

        // 2학년 세특
        if (perfByGradeCategory[2].general.length > 0) generalPerformances2.value = perfByGradeCategory[2].general
        if (perfByGradeCategory[2].career.length > 0) careerPerformances2.value = perfByGradeCategory[2].career
        if (perfByGradeCategory[2].arts.length > 0) peArtPerformances2.value = perfByGradeCategory[2].arts

        // 3학년 세특
        if (perfByGradeCategory[3].general.length > 0) generalPerformances3.value = perfByGradeCategory[3].general
        if (perfByGradeCategory[3].career.length > 0) careerPerformances3.value = perfByGradeCategory[3].career
        if (perfByGradeCategory[3].arts.length > 0) peArtPerformances3.value = perfByGradeCategory[3].arts
    }
}

// 교과 성적 조회
const fetchSubjectScores = async () => {
    try {
        // 강사/학원이 학생 데이터를 보는 경우 - subjects 데이터는 records API에서 이미 가져옴
        if (viewingStudentId.value) {
            let endpoint = ''
            if (viewerRole.value === 'instructor') {
                endpoint = `/instructors/me/students/${viewingStudentId.value}/records`
            } else if (viewerRole.value === 'academy') {
                endpoint = `/academy/students/${viewingStudentId.value}/records`
            }

            if (endpoint) {
                const response = await api.get(endpoint)
                if (response.data.success) {
                    const subjectScores = response.data.data.subjects || []
                    mapSubjectScores(subjectScores)
                }
            }
            return
        }

        const response = await api.get('/student-profile/grades')
        if (response.data.success) {
            const { subjectScores } = response.data.data
            mapSubjectScores(subjectScores || [])
        }
    } catch (err) {
        console.error('교과 성적 조회 실패:', err)
    }
}

// 교과 성적 매핑 헬퍼 함수
const mapSubjectScores = (subjectScores) => {
    if (!subjectScores || subjectScores.length === 0) return

    // 학년별, 과목유형별 매핑 헬퍼
    const mapGeneral = (s) => ({
        semester: s.semester || 1,
        subjectDivision: s.subjectDivision || '',
        subjectName: s.subjectName || '',
        credits: s.credits || '',
        rawScore: s.rawScore || '',
        subjectAverage: s.subjectAverage || '',
        standardDeviation: s.standardDeviation || '',
        achievementLevel: s.achievementLevel || '',
        totalStudents: s.totalStudents || '',
        classRank: s.classRank || ''
    })

    const mapCareer = (s) => ({
        semester: s.semester || 1,
        subjectDivision: s.subjectDivision || '',
        subjectName: s.subjectName || '',
        credits: s.credits || '',
        rawScore: s.rawScore || '',
        subjectAverage: s.subjectAverage || '',
        achievementLevel: s.achievementLevel || '',
        totalStudents: s.totalStudents || '',
        distributionA: s.achievementLevelDistributionA || '',
        distributionB: s.achievementLevelDistributionB || '',
        distributionC: s.achievementLevelDistributionC || ''
    })

    const mapPeArt = (s) => ({
        semester: s.semester || 1,
        subjectDivision: s.subjectDivision || '',
        subjectName: s.subjectName || '',
        credits: s.credits || '',
        achievementLevel: s.achievementLevel || ''
    })

    // 1학년 데이터
    const general1 = subjectScores.filter(s => s.subjectCategory === 'general' && s.year === 1).map(mapGeneral)
    const career1 = subjectScores.filter(s => s.subjectCategory === 'career' && s.year === 1).map(mapCareer)
    const peArt1 = subjectScores.filter(s => s.subjectCategory === 'arts' && s.year === 1).map(mapPeArt)

    if (general1.length > 0) generalSubjects.value = general1
    if (career1.length > 0) careerSubjects.value = career1
    if (peArt1.length > 0) peArtSubjects.value = peArt1

    // 2학년 데이터
    const general2 = subjectScores.filter(s => s.subjectCategory === 'general' && s.year === 2).map(mapGeneral)
    const career2 = subjectScores.filter(s => s.subjectCategory === 'career' && s.year === 2).map(mapCareer)
    const peArt2 = subjectScores.filter(s => s.subjectCategory === 'arts' && s.year === 2).map(mapPeArt)

    if (general2.length > 0) generalSubjects2.value = general2
    if (career2.length > 0) careerSubjects2.value = career2
    if (peArt2.length > 0) peArtSubjects2.value = peArt2

    // 3학년 데이터
    const general3 = subjectScores.filter(s => s.subjectCategory === 'general' && s.year === 3).map(mapGeneral)
    const career3 = subjectScores.filter(s => s.subjectCategory === 'career' && s.year === 3).map(mapCareer)
    const peArt3 = subjectScores.filter(s => s.subjectCategory === 'arts' && s.year === 3).map(mapPeArt)

    if (general3.length > 0) generalSubjects3.value = general3
    if (career3.length > 0) careerSubjects3.value = career3
    if (peArt3.length > 0) peArtSubjects3.value = peArt3
}

// 프론트엔드 필드명을 백엔드 필드명으로 변환
const convertToBackendFormat = (s) => ({
    semester: s.semester,
    subject: s.subjectDivision || '',
    subjectName: s.subjectName,
    unit: s.credits,
    rawScore: s.rawScore,
    avgScore: s.subjectAverage,
    stdDev: s.standardDeviation,
    achievement: s.achievementLevel || '',
    numStudents: s.totalStudents,
    rank: s.classRank,
    ratioA: s.distributionA,
    ratioB: s.distributionB,
    ratioC: s.distributionC
})

// 데이터 저장 (bulk-save 사용)
const saveRecords = async () => {
    saving.value = true
    try {
        const payload = {
            attendance: attendanceData.value,
            certificates: certifications.value,
            activities: creativeActivities.value.flatMap(activity => [
                {
                    grade: activity.grade,
                    type: 'autonomous',
                    hours: activity.autonomous.hours,
                    content: activity.autonomous.content
                },
                {
                    grade: activity.grade,
                    type: 'club',
                    hours: activity.club.hours,
                    content: activity.club.content,
                    extra: activity.club.extra
                },
                {
                    grade: activity.grade,
                    type: 'career',
                    hours: activity.career.hours,
                    content: activity.career.content,
                    extra: activity.career.extra
                }
            ]),
            volunteer: volunteerActivities.value.map(v => ({
                grade: v.grade,
                dateOrPeriod: v.period,
                place: v.organization,
                content: v.content,
                hours: v.hours
            })),
            behavior: behaviorNotes.value.map(b => ({
                grade: b.grade,
                opinion: b.content
            })),
            scores: {
                grade1: {
                    generalSubjects: generalSubjects.value.map(convertToBackendFormat),
                    careerSubjects: careerSubjects.value.map(convertToBackendFormat),
                    peArtsSubjects: peArtSubjects.value.map(convertToBackendFormat)
                },
                grade2: {
                    generalSubjects: generalSubjects2.value.map(convertToBackendFormat),
                    careerSubjects: careerSubjects2.value.map(convertToBackendFormat),
                    peArtsSubjects: peArtSubjects2.value.map(convertToBackendFormat)
                },
                grade3: {
                    generalSubjects: generalSubjects3.value.map(convertToBackendFormat),
                    careerSubjects: careerSubjects3.value.map(convertToBackendFormat),
                    peArtsSubjects: peArtSubjects3.value.map(convertToBackendFormat)
                }
            },
            // 세부능력 및 특기사항 (백엔드 형식: { "1": {"일반": {과목: 내용}, "진로": {...}, "체육예술": {...}}, ... })
            ability: {
                "1": {
                    "일반": Object.fromEntries(generalPerformances.value.filter(p => p.subject).map(p => [p.subject, p.performanceDetails])),
                    "진로": Object.fromEntries(careerPerformances.value.filter(p => p.subject).map(p => [p.subject, p.performanceDetails])),
                    "체육예술": Object.fromEntries(peArtPerformances.value.filter(p => p.subject).map(p => [p.subject, p.performanceDetails]))
                },
                "2": {
                    "일반": Object.fromEntries(generalPerformances2.value.filter(p => p.subject).map(p => [p.subject, p.performanceDetails])),
                    "진로": Object.fromEntries(careerPerformances2.value.filter(p => p.subject).map(p => [p.subject, p.performanceDetails])),
                    "체육예술": Object.fromEntries(peArtPerformances2.value.filter(p => p.subject).map(p => [p.subject, p.performanceDetails]))
                },
                "3": {
                    "일반": Object.fromEntries(generalPerformances3.value.filter(p => p.subject).map(p => [p.subject, p.performanceDetails])),
                    "진로": Object.fromEntries(careerPerformances3.value.filter(p => p.subject).map(p => [p.subject, p.performanceDetails])),
                    "체육예술": Object.fromEntries(peArtPerformances3.value.filter(p => p.subject).map(p => [p.subject, p.performanceDetails]))
                }
            },
            awards: awards.value.filter(a => a.awardName),
            readingRecords: readingRecords.value.filter(r => r.bookTitle)
        }

        await api.post('/student-profile/bulk-save', payload)
        alert('저장되었습니다.')
    } catch (err) {
        console.error('저장 실패:', err)
        alert('저장에 실패했습니다.')
    } finally {
        saving.value = false
    }
}

const handleUpload = () => {
    isUploadModalOpen.value = true
}

const handleEdit = async () => {
    if (isEditing.value) {
        // 편집 모드에서 저장
        await saveRecords()
        isEditing.value = false
    } else {
        // 편집 모드 시작
        isEditing.value = true
    }
}

const closeUploadModal = () => {
    isUploadModalOpen.value = false
}

const handleUploadSave = async (result) => {
    isUploadModalOpen.value = false

    if (result.method === 'document' || result.method === 'file') {
        // 추출된 데이터를 화면에 직접 매핑
        if (result.data) {
            mapExtractedData(result.data)
            // 매핑 후 자동 저장
            await saveRecords()
        }
    }
}

// PDF에서 추출된 데이터를 화면에 매핑하는 함수
const mapExtractedData = (data) => {
    console.log('[StudentRecord] Mapping extracted data:', data)

    // 1. 출결 데이터 매핑 (학년별)
    // Python API: { "1학년": { 수업일수, 결석_질병, 결석_미인정, ... }, "2학년": {...}, "3학년": {...} }
    if (data.attendance !== undefined) {
        // 먼저 모든 학년을 초기값으로 리셋
        attendanceData.value = [
            {
                grade: 1,
                attendanceDays: '',
                absenceDaysDisease: 0,
                absenceDaysUnauthorized: 0,
                absenceDaysEtc: 0,
                tardinessDisease: 0,
                tardinessUnauthorized: 0,
                tardinessEtc: 0,
                earlyLeaveDisease: 0,
                earlyLeaveUnauthorized: 0,
                earlyLeaveEtc: 0,
                absenceDuringClassDisease: 0,
                absenceDuringClassUnauthorized: 0,
                absenceDuringClassEtc: 0,
                attendanceNote: ''
            },
            {
                grade: 2,
                attendanceDays: '',
                absenceDaysDisease: 0,
                absenceDaysUnauthorized: 0,
                absenceDaysEtc: 0,
                tardinessDisease: 0,
                tardinessUnauthorized: 0,
                tardinessEtc: 0,
                earlyLeaveDisease: 0,
                earlyLeaveUnauthorized: 0,
                earlyLeaveEtc: 0,
                absenceDuringClassDisease: 0,
                absenceDuringClassUnauthorized: 0,
                absenceDuringClassEtc: 0,
                attendanceNote: ''
            },
            {
                grade: 3,
                attendanceDays: '',
                absenceDaysDisease: 0,
                absenceDaysUnauthorized: 0,
                absenceDaysEtc: 0,
                tardinessDisease: 0,
                tardinessUnauthorized: 0,
                tardinessEtc: 0,
                earlyLeaveDisease: 0,
                earlyLeaveUnauthorized: 0,
                earlyLeaveEtc: 0,
                absenceDuringClassDisease: 0,
                absenceDuringClassUnauthorized: 0,
                absenceDuringClassEtc: 0,
                attendanceNote: ''
            }
        ]

        // 데이터가 있으면 덮어쓰기
        if (data.attendance && Object.keys(data.attendance).length > 0) {
            const gradeMap = { '1학년': 0, '2학년': 1, '3학년': 2, '1': 0, '2': 1, '3': 2 }
            Object.entries(data.attendance).forEach(([gradeName, att]) => {
                const idx = gradeMap[gradeName]
                if (idx !== undefined && attendanceData.value[idx]) {
                    attendanceData.value[idx] = {
                        grade: parseInt(gradeName) || idx + 1,
                        attendanceDays: att.수업일수 || '',
                        absenceDaysDisease: att.결석_질병 ?? 0,
                        absenceDaysUnauthorized: att.결석_미인정 ?? 0,
                        absenceDaysEtc: att.결석_기타 ?? 0,
                        tardinessDisease: att.지각_질병 ?? 0,
                        tardinessUnauthorized: att.지각_미인정 ?? 0,
                        tardinessEtc: att.지각_기타 ?? 0,
                        earlyLeaveDisease: att.조퇴_질병 ?? 0,
                        earlyLeaveUnauthorized: att.조퇴_미인정 ?? 0,
                        earlyLeaveEtc: att.조퇴_기타 ?? 0,
                        absenceDuringClassDisease: att.결과_질병 ?? 0,
                        absenceDuringClassUnauthorized: att.결과_미인정 ?? 0,
                        absenceDuringClassEtc: att.결과_기타 ?? 0,
                        attendanceNote: att.특기사항 || ''
                    }
                }
            })
        }
    }

    // 2. 자격증 데이터 매핑
    // Python API: [ { 구분, "명칭 또는 종류", "번호 또는 내용", 취득연월일, 발급기관 } ]
    if (data.qualification !== undefined) {
        certifications.value = (data.qualification || []).map(q => ({
            certificationType: q.구분 || '',
            certificationName: q['명칭 또는 종류'] || '',
            certificationNumber: q['번호 또는 내용'] || '',
            acquisitionDate: q.취득연월일 || '',
            issuingOrganization: q.발급기관 || ''
        }))
    }

    // 3. 창의적 체험활동 데이터 매핑 (1,2,3학년)
    // Python API: { "1학년": { 자율활동: { 시간, 특기사항 }, 동아리활동: {...}, 진로활동: {...} }, "2학년": {...}, "3학년": {...} }
    if (data.creative) {
        ['1학년', '2학년', '3학년'].forEach((gradeName, idx) => {
            const gradeKey = data.creative[gradeName] || data.creative[String(idx + 1)]
            if (gradeKey) {
                if (gradeKey['자율활동']) {
                    creativeActivities.value[idx].autonomous = {
                        hours: parseInt(gradeKey['자율활동']['시간']) || 0,
                        content: gradeKey['자율활동']['특기사항'] || ''
                    }
                }
                if (gradeKey['동아리활동']) {
                    creativeActivities.value[idx].club = {
                        hours: parseInt(gradeKey['동아리활동']['시간']) || 0,
                        content: gradeKey['동아리활동']['특기사항'] || '',
                        extra: gradeKey['동아리활동']['자율동아리'] || gradeKey['동아리활동']['동아리명'] || ''
                    }
                }
                if (gradeKey['진로활동']) {
                    creativeActivities.value[idx].career = {
                        hours: parseInt(gradeKey['진로활동']['시간']) || 0,
                        content: gradeKey['진로활동']['특기사항'] || '',
                        extra: gradeKey['진로활동']['희망분야'] || ''
                    }
                }
            }
        })
    }

    // 4. 봉사활동 데이터 매핑
    // Python API: [ { 학년, "일자 또는 기간", "장소 및 활동내용", 시간, 누계시간 } ]
    // "장소 및 활동내용"은 "(학교)샘플고등학교 봉사활동 소양교육" 형태
    if (data.volunteer !== undefined) {
        volunteerActivities.value = (data.volunteer || []).map(v => {
            const fullContent = v['장소 및 활동내용'] || ''
            let organization = fullContent
            let content = ''

            // 기관명 키워드로 분리 (학교, 복지관, 센터, 회관, 병원 등으로 끝나는 부분까지가 기관명)
            // 예: "(학교)샘플고등학교 봉사활동 소양교육" -> organization: "(학교)샘플고등학교", content: "봉사활동 소양교육"
            const match = fullContent.match(/^(\([^)]+\).*?(?:학교|복지관|센터|회관|병원|도서관|박물관|미술관|체육관|관|원|단))\s*(.*)/)
            if (match) {
                organization = match[1]
                content = match[2] || ''
            }

            return {
                grade: parseInt(v['학년']) || 1,
                period: v['일자 또는 기간'] || '',
                organization: organization,
                content: content,
                hours: parseInt(v['시간']) || 0
            }
        })
    }

    // 5. 행동특성 및 종합의견 매핑
    // Python API: { "1학년": "...", "2학년": "...", "3학년": "..." }
    if (data.character !== undefined) {
        const charEntries = Object.entries(data.character || {})
        behaviorNotes.value = charEntries.map(([gradeKey, content]) => {
            // "1학년"에서 숫자만 추출
            const gradeNum = parseInt(gradeKey.replace(/[^0-9]/g, '')) || 1
            return {
                grade: gradeNum,
                content: content || ''
            }
        })
    }

    // 6. 수상경력 데이터 매핑
    // Python API: [ { 학년, 학기, 수상명, 등급, 수상연월일, 수여기관, 참가대상 } ]
    if (data.award !== undefined) {
        awards.value = (data.award || []).map(a => ({
            year: a.학년 || 1,
            semester: a.학기 || 1,
            awardName: a.수상명 || '',
            awardGrade: a.등급 || '',
            awardDate: a.수상연월일 || '',
            awardingOrganization: a.수여기관 || '',
            participants: a.참가대상 || ''
        }))
    }

    // 7. 성적 데이터 매핑
    // Python API: { "1학년": { "일반": [...], "진로": [...], "체육예술": [...] } }
    if (data.scores || data['성적']) {
        mapScoresData(data.scores || data['성적'])
    }

    // 8. 세부능력 및 특기사항 매핑
    // Python API: { 1: { 과목명: "특기사항...", ... }, 2: {...}, 3: {...} }
    if (data.ability) {
        mapAbilityData(data.ability)
    }
}

// 성적 데이터 매핑 (Python API 구조에 맞게)
// API 응답: { "1학년": { "일반": [...], "진로": [...], "체육예술": [...] } }
const mapScoresData = (scores) => {
    // 학년별로 분리된 배열
    const grade1 = { general: [], career: [], peArt: [] }
    const grade2 = { general: [], career: [], peArt: [] }
    const grade3 = { general: [], career: [], peArt: [] }

    // 과목 데이터 변환 함수
    const convertSubject = (subj) => {
        // 성취도비율 파싱 (예: "A(58.4) B(34.2) C(7.4)")
        let distributionA = '', distributionB = '', distributionC = ''
        if (subj.성취도비율) {
            const ratioMatch = subj.성취도비율.match(/A\(([^)]+)\)\s*B\(([^)]+)\)\s*C\(([^)]+)\)/)
            if (ratioMatch) {
                distributionA = ratioMatch[1]
                distributionB = ratioMatch[2]
                distributionC = ratioMatch[3]
            }
        }

        const converted = {
            semester: subj.학기 || 1,
            subjectDivision: subj.교과 || '',
            subjectName: subj.과목 || '',
            credits: subj.단위수 || '',
            rawScore: subj.원점수 || '',
            subjectAverage: subj.과목평균 || subj.평균 || '',
            standardDeviation: subj.표준편차 || '',
            achievementLevel: subj.성취도 || '',
            totalStudents: subj.수강자수 || '',
            classRank: subj.석차등급 || subj.등급 || '',
            distributionA,
            distributionB,
            distributionC
        }
        return converted
    }

    // 학년별 성적 데이터 처리
    Object.entries(scores).forEach(([gradeKey, gradeData]) => {
        // 학년 파싱 (예: "1학년" -> 1, "2" -> 2)
        const gradeNum = parseInt(gradeKey.replace(/[^0-9]/g, '')) || 1
        const targetGrade = gradeNum === 1 ? grade1 : gradeNum === 2 ? grade2 : grade3

        // 중첩 구조인 경우 (새 형식): { "일반": [...], "진로": [...], "체육예술": [...] }
        if (gradeData && typeof gradeData === 'object' && !Array.isArray(gradeData)) {
            if (gradeData['일반']) {
                gradeData['일반'].forEach(subj => targetGrade.general.push(convertSubject(subj)))
            }
            if (gradeData['진로']) {
                gradeData['진로'].forEach(subj => targetGrade.career.push(convertSubject(subj)))
            }
            if (gradeData['체육예술']) {
                gradeData['체육예술'].forEach(subj => targetGrade.peArt.push(convertSubject(subj)))
            }
        }
        // 플랫 배열인 경우 (이전 형식): [ {...}, {...} ]
        else if (Array.isArray(gradeData)) {
            gradeData.forEach(subj => {
                const converted = convertSubject(subj)
                const subjectName = (subj.과목 || '').toLowerCase()

                if (subjectName.includes('체육') || subjectName.includes('음악') ||
                    subjectName.includes('미술') || subjectName.includes('운동') ||
                    subjectName.includes('스포츠')) {
                    targetGrade.peArt.push(converted)
                } else if (subj.성취도비율) {
                    targetGrade.career.push(converted)
                } else {
                    targetGrade.general.push(converted)
                }
            })
        }
    })

    // 학년별 데이터 적용 (빈 배열이어도 무조건 덮어쓰기)
    generalSubjects.value = grade1.general
    careerSubjects.value = grade1.career
    peArtSubjects.value = grade1.peArt

    generalSubjects2.value = grade2.general
    careerSubjects2.value = grade2.career
    peArtSubjects2.value = grade2.peArt

    generalSubjects3.value = grade3.general
    careerSubjects3.value = grade3.career
    peArtSubjects3.value = grade3.peArt
}

// 세부능력 및 특기사항 매핑
// Python API: { "1": {"일반": {과목: 내용}, "진로": {...}, "체육예술": {...}}, "2": {...}, "3": {...} }
const mapAbilityData = (ability) => {
    // 학년별 + 카테고리별 배열
    const grade1General = []
    const grade1Career = []
    const grade1PeArt = []
    const grade2General = []
    const grade2Career = []
    const grade2PeArt = []
    const grade3General = []
    const grade3Career = []
    const grade3PeArt = []

    // 학년별 세부능력 데이터 처리
    Object.entries(ability).forEach(([gradeKey, gradeData]) => {
        if (gradeData && typeof gradeData === 'object') {
            // 학년 파싱 (예: "1학년" -> 1, "2" -> 2)
            const gradeNum = parseInt(gradeKey.replace(/[^0-9]/g, '')) || 1

            // 카테고리별 처리 (일반, 진로, 체육예술)
            Object.entries(gradeData).forEach(([category, subjects]) => {
                if (subjects && typeof subjects === 'object') {
                    // 해당 학년/카테고리에 맞는 배열 선택
                    let targetPerf
                    if (category === '일반') {
                        targetPerf = gradeNum === 1 ? grade1General : gradeNum === 2 ? grade2General : grade3General
                    } else if (category === '진로') {
                        targetPerf = gradeNum === 1 ? grade1Career : gradeNum === 2 ? grade2Career : grade3Career
                    } else if (category === '체육예술') {
                        targetPerf = gradeNum === 1 ? grade1PeArt : gradeNum === 2 ? grade2PeArt : grade3PeArt
                    }

                    if (targetPerf) {
                        Object.entries(subjects).forEach(([subject, content]) => {
                            if (content && typeof content === 'string') {
                                targetPerf.push({
                                    subject: subject,
                                    performanceDetails: content
                                })
                            }
                        })
                    }
                }
            })
        }
    })

    // 학년별/카테고리별 데이터 적용 (빈 배열이어도 무조건 덮어쓰기)
    generalPerformances.value = grade1General
    careerPerformances.value = grade1Career
    peArtPerformances.value = grade1PeArt

    generalPerformances2.value = grade2General
    careerPerformances2.value = grade2Career
    peArtPerformances2.value = grade2PeArt

    generalPerformances3.value = grade3General
    careerPerformances3.value = grade3Career
    peArtPerformances3.value = grade3PeArt
}

const goToProfileEdit = () => {
    router.push('/student/mypage/edit')
}

const goToPrevious = () => {
    router.back()
}

const goToNext = () => {
    router.push('/my-admission/grade-management')
}

// 읽기 전용 모드에서 뒤로가기
const goBack = () => {
    if (viewerRole.value === 'instructor') {
        router.push('/instructor/mypage/students')
    } else if (viewerRole.value === 'academy') {
        router.push('/academy/mypage/students')
    } else {
        router.back()
    }
}

onMounted(async () => {
    loading.value = true
    await Promise.all([fetchProfile(), fetchRecords(), fetchSubjectScores()])
    loading.value = false
})
</script>

<style scoped>
/* Page Wrapper */
.page-wrapper {
    width: 100%;
    background-color: #ffffff;
    min-height: 100vh;
}

.page-container {
    display: flex;
    flex-direction: column;
    gap: 52px;
    max-width: 1728px;
    margin: 0 auto;
    padding: 72px 0 120px 0;
}

/* Page Header */
.page-header {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
}

.page-title {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 56px;
    line-height: 1.3;
    letter-spacing: -2.24px;
    color: #0f0f0f;
    margin: 0;
}

.page-desc {
    font-family: 'Pretendard', sans-serif;
    font-weight: 400;
    font-size: 20px;
    line-height: 1.8;
    letter-spacing: -0.8px;
    color: #3a3a3a;
    margin: 0;
}

/* Profile Section */
.profile-section {
    width: 100%;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.profile-left {
    display: flex;
    gap: 20px;
    align-items: center;
}

.profile-avatar {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    overflow: hidden;
}

.profile-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.profile-info-group {
    display: flex;
    gap: 20px;
    align-items: center;
}

.profile-name-group {
    display: flex;
    gap: 16px;
    align-items: center;
}

.profile-name {
    font-family: 'Pretendard', sans-serif;
    font-weight: 700;
    font-size: 32px;
    line-height: 1.3;
    letter-spacing: -1.28px;
    text-transform: uppercase;
    color: #0f0f0f;
    margin: 0;
}

.profile-arrow-icon {
    width: 24px;
    height: 24px;
    cursor: pointer;
}

.profile-label {
    background-color: #e3e9ff;
    border-radius: 26px;
    padding: 5px 14px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #1144ff;
}

.profile-school-info {
    display: flex;
    gap: 10px;
    align-items: center;
}

.school-item {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1.3;
    letter-spacing: -0.8px;
    text-transform: uppercase;
    color: #0f0f0f;
}

.separator {
    width: 6px;
    height: 6px;
    background-color: #E8E8E8;
    border-radius: 50%;
}

.profile-actions {
    display: flex;
    gap: 10px;
}

.profile-button {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 14px 18px 14px 16px;
    border-radius: 8px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1;
    letter-spacing: -0.8px;
    cursor: pointer;
    transition: all 0.2s;
}

.profile-button--primary {
    background-color: #1144ff;
    border: 1px solid #1144ff;
    color: #ffffff;
}

.profile-button--primary:hover {
    background-color: #0d35cc;
    border-color: #0d35cc;
}

.profile-button--secondary {
    background-color: #ffffff;
    border: 1px solid #c2c2c2;
    color: #1e1e1e;
}

.profile-button--secondary:hover {
    border-color: #8a8a8a;
}

.profile-button-icon {
    width: 24px;
    height: 24px;
}

/* Warning Box */
.warning-box {
    width: 100%;
    background-color: #fff3f3;
    border: 1px solid #f3dbdb;
    border-radius: 12px;
    padding: 24px;
    display: flex;
    gap: 10px;
    align-items: center;
}

.warning-icon {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    filter: invert(42%) sepia(72%) saturate(4842%) hue-rotate(337deg) brightness(97%) contrast(91%);
}

.warning-text {
    font-family: 'Pretendard', sans-serif;
    font-weight: 500;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -0.6px;
    color: #e85555;
}

.warning-text p {
    margin: 0;
}

/* Content Sections */
.content-sections {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 40px;
}

/* Step Section */
.step-section {
    width: 100%;
}

.step-header {
    background-color: #f4f4fe;
    border-radius: 20px;
    padding: 30px 40px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.step-header-left {
    display: flex;
    gap: 10px;
    align-items: center;
}

.step-badge {
    background-color: #d6d6f8;
    border-radius: 12px;
    padding: 4px 10px;
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 15px;
    line-height: 1;
    letter-spacing: -0.6px;
    color: #5352e8;
}

.step-title {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 20px;
    line-height: 1;
    letter-spacing: -0.8px;
    color: #0f0f0f;
    margin: 0;
}

.step-toggle-icon {
    width: 32px;
    height: 32px;
}

/* Subsection */
.subsection {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.subsection-header {
    border-bottom: 1px solid #e8e8e8;
    padding-top: 10px;
    padding-bottom: 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.subsection-title {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.3;
    letter-spacing: -0.96px;
    color: #0f0f0f;
    margin: 0;
}

.subsection-info {
    display: flex;
    gap: 4px;
    align-items: center;
}

.info-icon {
    width: 18px;
    height: 18px;
}

.info-text {
    font-family: 'Pretendard', sans-serif;
    font-weight: 400;
    font-size: 15px;
    line-height: 1.3;
    letter-spacing: -0.6px;
    color: #8a8a8a;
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

.table-select {
    appearance: none;
    background-image: url('@/assets/icons/dropdown.svg');
    background-repeat: no-repeat;
    background-position: right 16px center;
    background-size: 20px;
    padding-right: 46px;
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
    font-weight: 500;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
}

.sum-value {
    background-color: #ffffff;
    padding: 16px 20px;
    display: flex;
    align-items: center;
    font-family: 'Pretendard', sans-serif;
    font-weight: 500;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
}

.sum-label {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 16px;
    line-height: 1.5;
    letter-spacing: -0.64px;
    color: #0f0f0f;
}

.sum-value {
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
    justify-content: space-between;
    padding-top: 20px;
    gap: 16px;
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

/* Back Button */
.btn-back {
    display: flex;
    align-items: center;
    gap: 8px;
    background: none;
    border: none;
    font-family: 'Pretendard', sans-serif;
    font-size: 16px;
    font-weight: 500;
    color: #0F0F0F;
    cursor: pointer;
    padding: 0;
    margin-bottom: 20px;
}

.btn-back:hover {
    color: #1144FF;
}

/* Read-only Mode */
.content-sections--readonly input,
.content-sections--readonly select,
.content-sections--readonly textarea {
    pointer-events: none;
    background-color: #f5f5f5;
    color: #3a3a3a;
}

/* Disabled State */
.table-input:disabled,
.table-select:disabled,
.table-textarea:disabled {
    background-color: #f5f5f5;
    color: #3a3a3a;
    cursor: not-allowed;
}

/* ========== Mobile Responsive ========== */
@media (max-width: 768px) {
    .student-record-content {
        gap: 40px;
        margin-top: 40px;
    }

    /* Profile Section */
    .profile-section {
        padding: 20px;
        flex-direction: column;
        gap: 20px;
    }

    .profile-left {
        flex-direction: column;
        align-items: flex-start;
        gap: 20px;
        width: 100%;
    }

    .profile-avatar {
        width: 72px;
        height: 72px;
    }

    .profile-info-group {
        flex-direction: row;
        gap: 20px;
        align-items: center;
        width: auto;
    }

    .profile-name-group {
        gap: 16px;
    }

    .profile-name {
        font-size: 32px;
        letter-spacing: -1.28px;
    }

    .profile-arrow-icon {
        width: 24px;
        height: 24px;
    }

    .profile-label {
        font-size: 16px;
        letter-spacing: -0.64px;
        padding: 5px 14px;
    }

    .profile-school-info {
        flex-wrap: wrap;
        gap: 10px;
    }

    .school-item {
        font-size: 18px;
        letter-spacing: -0.72px;
    }

    .separator {
        width: 6px;
        height: 6px;
    }

    .profile-actions {
        width: 100%;
        flex-direction: row;
        gap: 10px;
    }

    .profile-button {
        width: auto;
        justify-content: center;
        padding: 10px 18px 10px 16px;
        font-size: 16px;
        letter-spacing: -0.64px;
    }

    .profile-button-icon {
        width: 24px;
        height: 24px;
    }

    /* Warning Box */
    .warning-box {
        padding: 16px;
        gap: 8px;
    }

    .warning-icon {
        width: 16px;
        height: 16px;
    }

    .warning-text {
        font-size: 12px;
        letter-spacing: -0.48px;
        line-height: 1.5;
    }

    /* Content Sections */
    .content-sections {
        gap: 24px;
    }

    /* Step Section */
    .step-header {
        padding: 20px;
        border-radius: 12px;
    }

    .step-header-left {
        gap: 8px;
    }

    .step-badge {
        font-size: 12px;
        letter-spacing: -0.48px;
        padding: 4px 8px;
        border-radius: 8px;
    }

    .step-title {
        font-size: 16px;
        letter-spacing: -0.64px;
    }

    /* Subsection */
    .subsection {
        gap: 16px;
    }

    .subsection-header {
        padding-top: 8px;
        padding-bottom: 8px;
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
    }

    .subsection-title {
        font-size: 18px;
        letter-spacing: -0.72px;
    }

    .subsection-info {
        gap: 4px;
    }

    .info-icon {
        width: 14px;
        height: 14px;
        flex-shrink: 0;
    }

    .info-text {
        font-size: 12px;
        letter-spacing: -0.48px;
        line-height: 1.4;
    }

    /* Attendance - PC 테이블 숨기고 모바일 폼 표시 */
    .attendance-pc {
        display: none;
    }

    .attendance-form-mobile {
        display: flex;
        flex-direction: column;
        width: 100%;
        gap: 0;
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
        padding: 0 10px;
        min-width: 0;
    }

    .form-input-wrapper-fixed {
        flex: 1 0 0;
        max-width: 270px;
        padding: 0 10px;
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
        display: flex;
        flex-direction: column;
        width: 100%;
        gap: 0;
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
        font-weight: 600;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: left;
        flex-shrink: 0;
    }

    .form-input-wrapper-creative {
        flex: 1 0 0;
        min-width: 0;
    }

    .form-textarea-mobile {
        width: 100%;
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
        resize: none;
    }

    .form-textarea-mobile::placeholder {
        color: #8a8a8a;
    }

    .form-textarea-104 {
        height: 104px;
    }

    .form-textarea-110 {
        height: 110px;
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
        min-width: 100px;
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

    /* Subject (과목) - PC 테이블 숨기고 모바일 폼 표시 */
    .subject-general-pc,
    .subject-career-pc,
    .subject-career2-pc,
    .pe-arts-form1-pc,
    .pe-arts-form2-pc,
    .behavior-pc {
        display: none;
    }

    .subject-general-form-mobile,
    .subject-career-form-mobile,
    .subject-career-form2-mobile,
    .pe-arts-form1-mobile,
    .pe-arts-subsection2-mobile,
    .pe-arts-details-mobile,
    .behavior-form-mobile {
        display: flex;
        flex-direction: column;
        width: 100%;
        gap: 0;
    }

    .pe-arts-form1-mobile {
        border-top: 2px solid #b1b5be;
        padding-top: 0;
    }

    .pe-arts-subsection2-mobile {
        border-top: 2px solid #b1b5be;
        margin-top: 50px;
        padding-top: 0;
    }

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
        align-items: center;
        justify-content: flex-start;
        gap: 4px;
    }

    .label-text {
        color: #0f0f0f;
    }

    .label-required {
        color: #1144ff;
    }

    .form-input-wrapper-subject-select {
        flex: 1 0 0;
        max-width: 153px;
        min-width: 0;
    }

    .form-input-wrapper-subject-full {
        flex: 1 0 0;
        min-width: 0;
    }

    .form-label-subject-medium {
        width: 120px;
        padding: 16px 0;
        font-family: 'Pretendard', sans-serif;
        font-weight: 500;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: left;
        flex-shrink: 0;
    }

    .form-label-subject-small {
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

    .form-label-subject-full {
        width: 100%;
        padding: 16px 0;
        font-family: 'Pretendard', sans-serif;
        font-weight: 600;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: left;
    }

    .form-value-subject {
        flex: 1 0 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: 'Pretendard', sans-serif;
        font-weight: 500;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: center;
    }

    .form-section-header {
        display: flex;
        align-items: center;
        padding: 16px 0;
        width: 100%;
    }

    .form-section-header-text {
        font-family: 'Pretendard', sans-serif;
        font-weight: 600;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: center;
        width: 100%;
    }

    .form-input-wrapper-subject-textarea {
        width: 100%;
    }

    .form-section-header-achievement {
        display: flex;
        align-items: center;
        padding: 16px 0;
        width: 100%;
    }

    .form-section-header-achievement .form-section-header-text {
        text-align: left;
    }

    .form-input-wrapper-subject-readonly {
        flex: 1 0 0;
        min-width: 0;
        display: flex;
        align-items: center;
        justify-content: flex-start;
        align-self: center;
    }

    .form-readonly-value {
        font-family: 'Pretendard', sans-serif;
        font-weight: 500;
        font-size: 18px;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: left;
    }

    /* Tables - Enable horizontal scroll */
    .certificate-table,
    .creative-activity-table,
    .volunteer-table,
    .subject-grade-table,
    .subject-detail-table,
    .behavior-table {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
    }

    /* Table Headers */
    .table-header-cell,
    .table-header-cell-main,
    .table-header-subcell,
    .simple-table-cell,
    .subject-header-cell,
    .detail-header-cell,
    .behavior-header-cell {
        font-size: 14px;
        letter-spacing: -0.56px;
        padding: 12px 16px;
        min-width: 80px;
    }

    /* Achievement Distribution */
    .achievement-distribution-title {
        font-size: 14px;
        letter-spacing: -0.56px;
        padding: 12px 16px;
    }

    /* Table Inputs */
    .table-input,
    .table-select {
        height: 44px;
        padding: 12px 16px;
        font-size: 14px;
        letter-spacing: -0.56px;
        border-radius: 4px;
    }

    .table-select {
        background-size: 16px;
        background-position: right 12px center;
        padding-right: 36px;
    }

    .table-textarea {
        min-height: 88px;
        padding: 12px 16px;
        font-size: 14px;
        letter-spacing: -0.56px;
        border-radius: 4px;
    }

    /* Activity Type */
    .activity-type {
        font-size: 14px;
        letter-spacing: -0.56px;
        padding: 8px;
        min-width: 100px;
    }

    /* Sum Row */
    .sum-label,
    .sum-value {
        font-size: 14px;
        letter-spacing: -0.56px;
        padding: 12px 16px;
    }

    /* Step Indicator */
    .step-indicator {
        display: flex;
        justify-content: space-between;
        border-bottom: 1px solid #e8e8e8;
    }

    .step-item {
        padding-bottom: 16px;
    }

    .step-text {
        font-size: 16px;
        letter-spacing: -0.64px;
    }

    /* Navigation Buttons */
    .navigation-buttons {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        width: 100%;
    }

    .navigation-buttons :deep(button) {
        font-family: 'Pretendard', sans-serif;
        padding: 10px 18px 10px 15px !important;
        font-size: 16px !important;
        font-weight: 600 !important;
        line-height: 1 !important;
        letter-spacing: -0.64px !important;
        border-radius: 6px !important;
        gap: 8px !important;
    }

    .navigation-buttons :deep(button:first-child) {
        padding: 10px 18px 10px 15px !important;
    }

    .navigation-buttons :deep(button:last-child) {
        padding: 10px 15px 10px 18px !important;
    }
}
</style>
