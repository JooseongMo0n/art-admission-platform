<template>
    <PageTitle
        title="성적"
        subtitle="학년 · 학기별 성적을 입력해 관리하세요. 이미 AI 분석하기에서 입력한 성적은 자동으로 불러와 집니다."
    />

    <div class="grade-edit-content">
        <!-- Profile Section -->
            <div class="profile-section">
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
                        <span class="school-item">{{ schoolTypeLabel }}</span>
                        <span class="separator"></span>
                        <span class="school-item">{{ userProfile.entryYear }}년 입학</span>
                        <span class="separator"></span>
                        <span class="school-item">{{ userProfile.grade }}학년</span>
                    </div>
                </div>
                <div class="profile-actions">
                    <button class="profile-button profile-button--primary" @click="handleExcelUpload">
                        <img src="@/assets/icons/icon-upload.svg" alt="" class="profile-button-icon" />
                        <span>엑셀로 성적 업로드</span>
                    </button>
                    <button class="profile-button profile-button--secondary" @click="handleImportFromRecord">
                        <img src="@/assets/icons/icon-download.svg" alt="" class="profile-button-icon" />
                        <span>생기부 성적 가져오기</span>
                    </button>
                    <button class="profile-button profile-button--success" @click="handleDownloadTemplate">
                        <img src="@/assets/icons/icon-exeldown.svg" alt="" class="profile-button-icon" />
                        <span>생기부 PDF업로드 하기</span>
                    </button>
                    <button class="profile-button profile-button--outline" @click="handleEdit">
                        <img src="@/assets/icons/icon-edit-black.svg" alt="" class="profile-button-icon" />
                        <span>수정하기</span>
                    </button>
                </div>
            </div>

            <!-- Warning Message -->
            <div class="warning-box">
                <img src="@/assets/icons/alert-circle.svg" alt="" class="warning-icon" />
                <p class="warning-text">
                    유료분석은 생활기록부·성적 통합 '수정 1회'만 가능합니다. <br />
                    이후에는 무료 버전만 제공되며, 유료 리포트를 원하실 경우 이용권을 추가 결제해야 합니다. 입력 내용은 신중히 확인해 주세요.
                </p>
            </div>

            <!-- Content Section -->
            <div class="content-section">
                <!-- 선택한 학기의 성적 -->
                <div class="grade-accordion">
                    <div class="accordion-header open">
                        <h2 class="accordion-title">{{ selectedYear }}학년 {{ selectedSemester }}학기</h2>
                    </div>

                    <div class="accordion-content">
                        <!-- 일반선택과목 -->

                        <div class="subsection">
                            <div class="subsection-header">
                                <h4 class="subsection-title">{{ selectedYear }}학년 일반선택과목</h4>
                            </div>

                            <div class="subject-table-wrapper">
                                <!-- 과목 성적 테이블 -->
                                <div class="subject-grade-table general-subject-table-pc">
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

                                <!-- 모바일 폼 -->
                                <div class="general-subject-form-mobile">
                                    <div v-for="(subject, index) in generalSubjects" :key="'general-mobile-' + index" class="mobile-subject-card">
                                        <!-- 학기 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">학기</div>
                                            <div class="form-input-wrapper-mobile">
                                                <select v-model="subject.semester" class="form-select-mobile" :disabled="!isEditing">
                                                    <option :value="1">1</option>
                                                    <option :value="2">2</option>
                                                </select>
                                            </div>
                                        </div>
                                        <!-- 교과 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">교과</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.subjectDivision" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 과목 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">과목</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.subjectName" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 단위수 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">단위수</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.credits" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 원점수 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">원점수</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.rawScore" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 과목평균 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">과목평균</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.subjectAverage" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 표준편차 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">표준편차</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.standardDeviation" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 성취도 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">성취도</div>
                                            <div class="form-input-wrapper-mobile">
                                                <select v-model="subject.achievementLevel" class="form-select-mobile" :disabled="!isEditing">
                                                    <option value="">선택</option>
                                                    <option value="A">A</option>
                                                    <option value="B">B</option>
                                                    <option value="C">C</option>
                                                    <option value="D">D</option>
                                                    <option value="E">E</option>
                                                </select>
                                            </div>
                                        </div>
                                        <!-- 수강자수 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">수강자수</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.totalStudents" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 석차등급 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">석차등급</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.classRank" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                    </div>
                                    <!-- 이수단위합계 -->
                                    <div class="form-row-mobile form-sum-row-mobile">
                                        <div class="form-label-mobile">이수단위합계</div>
                                        <div class="form-value-mobile">{{ generalCreditsTotal }}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 진로선택과목 -->
                        <div class="subsection">
                            <div class="subsection-header">
                                <h4 class="subsection-title">{{ selectedYear }}학년 진로선택과목</h4>
                            </div>

                            <div class="subject-table-wrapper">
                                <!-- 과목 성적 테이블 -->
                                <div class="subject-grade-table career-subject-table-pc">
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
                                            <input v-model="subject.distributionA" type="text" class="table-input" :disabled="!isEditing"
                                                style="padding: 16px 0; text-align: center;" placeholder="입력" />
                                        </div>
                                        <div class="table-input-cell" style="width: 80px;">
                                            <input v-model="subject.distributionB" type="text" class="table-input" :disabled="!isEditing"
                                                style="padding: 16px 0; text-align: center;" placeholder="입력" />
                                        </div>
                                        <div class="table-input-cell" style="width: 80px;">
                                            <input v-model="subject.distributionC" type="text" class="table-input" :disabled="!isEditing"
                                                style="padding: 16px 0; text-align: center;" placeholder="입력" />
                                        </div>
                                    </div>

                                    <!-- 이수단위합계 행 -->
                                    <div class="subject-sum-row">
                                        <div class="sum-label" style="width: 267px;">이수단위합계</div>
                                        <div class="sum-value" style="flex: 1;">{{ careerCreditsTotal }}</div>
                                    </div>
                                </div>

                                <!-- 모바일 폼 -->
                                <div class="career-subject-form-mobile">
                                    <div v-for="(subject, index) in careerSubjects" :key="'career-mobile-' + index" class="mobile-subject-card">
                                        <!-- 학기 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">학기</div>
                                            <div class="form-input-wrapper-mobile">
                                                <select v-model="subject.semester" class="form-select-mobile" :disabled="!isEditing">
                                                    <option :value="1">1</option>
                                                    <option :value="2">2</option>
                                                </select>
                                            </div>
                                        </div>
                                        <!-- 교과 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">교과</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.subjectDivision" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 과목 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">과목</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.subjectName" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 단위수 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">단위수</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.credits" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 원점수 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">원점수</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.rawScore" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 과목평균 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">과목평균</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.subjectAverage" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 성취도 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">성취도</div>
                                            <div class="form-input-wrapper-mobile">
                                                <select v-model="subject.achievementLevel" class="form-select-mobile" :disabled="!isEditing">
                                                    <option value="">선택</option>
                                                    <option value="A">A</option>
                                                    <option value="B">B</option>
                                                    <option value="C">C</option>
                                                </select>
                                            </div>
                                        </div>
                                        <!-- 수강자수 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">수강자수</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.totalStudents" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 성취도별 분포비율 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">분포 A</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.distributionA" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">분포 B</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.distributionB" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">분포 C</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.distributionC" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                    </div>
                                    <!-- 이수단위합계 -->
                                    <div class="form-row-mobile form-sum-row-mobile">
                                        <div class="form-label-mobile">이수단위합계</div>
                                        <div class="form-value-mobile">{{ careerCreditsTotal }}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="subsection">
                            <div class="subsection-header">
                                <h4 class="subsection-title">{{ selectedYear }}학년 체육ㆍ예술 과목</h4>
                            </div>

                            <div class="subject-table-wrapper">
                                <!-- 과목 성적 테이블 -->
                                <div class="subject-grade-table pe-arts-table-pc">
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
                                        <div class="sum-label" style="width: 267px;">이수단위합계</div>
                                        <div class="sum-value" style="flex: 1;">{{ peArtCreditsTotal }}</div>
                                    </div>
                                </div>

                                <!-- 모바일 폼 -->
                                <div class="pe-arts-form-mobile">
                                    <div v-for="(subject, index) in peArtSubjects" :key="'pearts-mobile-' + index" class="mobile-subject-card">
                                        <!-- 학기 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">학기</div>
                                            <div class="form-input-wrapper-mobile">
                                                <select v-model="subject.semester" class="form-select-mobile" :disabled="!isEditing">
                                                    <option :value="1">1</option>
                                                    <option :value="2">2</option>
                                                </select>
                                            </div>
                                        </div>
                                        <!-- 교과 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">교과</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.subjectDivision" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 과목 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">과목</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.subjectName" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 단위수 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">단위수</div>
                                            <div class="form-input-wrapper-mobile">
                                                <input v-model="subject.credits" type="text" class="form-input-mobile" :disabled="!isEditing" placeholder="입력" />
                                            </div>
                                        </div>
                                        <!-- 성취도 -->
                                        <div class="form-row-mobile">
                                            <div class="form-label-mobile">성취도</div>
                                            <div class="form-input-wrapper-mobile">
                                                <select v-model="subject.achievementLevel" class="form-select-mobile" :disabled="!isEditing">
                                                    <option value="">선택</option>
                                                    <option value="A">A</option>
                                                    <option value="B">B</option>
                                                    <option value="C">C</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                    <!-- 이수단위합계 -->
                                    <div class="form-row-mobile form-sum-row-mobile">
                                        <div class="form-label-mobile">이수단위합계</div>
                                        <div class="form-value-mobile">{{ peArtCreditsTotal }}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Navigation Buttons -->
                <div class="navigation-buttons">
                    <Button
                        padding="10px 18px 10px 15px"
                        :fontSize="24"
                        fontWeight="600"
                        backgroundColor="#FFFFFF"
                        textColor="#1144FF"
                        borderStyle="solid"
                        borderWidth="1px"
                        borderColor="#1144FF"
                        borderRadius="6px"
                        iconPosition="left"
                        iconType="arrow"
                        :gap="8"
                        @click="handlePrevious"
                    >
                        이전으로
                    </Button>
                    <Button
                        padding="10px 15px 10px 18px"
                        :fontSize="24"
                        fontWeight="600"
                        backgroundColor="#FFFFFF"
                        textColor="#1144FF"
                        borderStyle="solid"
                        borderWidth="1px"
                        borderColor="#1144FF"
                        borderRadius="6px"
                        iconPosition="right"
                        iconType="arrow"
                        :gap="8"
                        @click="handleNext"
                    >
                        다음으로
                    </Button>
                </div>
            </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import api from '@/utils/api'
import Button from '@/components/common/Button.vue'
import PageTitle from '@/components/common/PageTitle.vue'
import defaultAvatar from '@/assets/placeholder.svg'

const router = useRouter()
const route = useRoute()

// URL 쿼리에서 학기 정보 파싱 (예: "1-1" -> year: 1, semester: 1)
const semesterParam = computed(() => route.query.semester || '1-1')
const selectedYear = computed(() => parseInt(semesterParam.value.split('-')[0]) || 1)
const selectedSemester = computed(() => parseInt(semesterParam.value.split('-')[1]) || 1)
const isViewMode = computed(() => route.query.mode === 'view')

// 편집 모드 (view 모드로 들어오면 false, 등록 모드로 들어오면 true)
const isEditing = ref(false)

// User Profile Data
const userProfile = ref({
    name: '',
    role: '학생',
    profileImage: null,
    school: {
        name: '',
        type: ''
    },
    entryYear: '',
    grade: ''
})

const loading = ref(true)

// 성적 데이터
const generalSubjects = ref([])
const careerSubjects = ref([])
const peArtSubjects = ref([])

// 학교 유형 표시
const schoolTypeLabel = computed(() => {
    const types = {
        general: '일반고',
        special: '특목고',
        autonomous: '자율고',
        vocational: '특성화고',
        art: '예술고'
    }
    return types[userProfile.value.school?.type] || userProfile.value.school?.type || ''
})

// 이수단위 합계 계산
const generalCreditsTotal = computed(() => {
    return generalSubjects.value.reduce((sum, s) => sum + (parseFloat(s.credits) || 0), 0)
})
const careerCreditsTotal = computed(() => {
    return careerSubjects.value.reduce((sum, s) => sum + (parseFloat(s.credits) || 0), 0)
})
const peArtCreditsTotal = computed(() => {
    return peArtSubjects.value.reduce((sum, s) => sum + (parseFloat(s.credits) || 0), 0)
})

// 프로필 정보 가져오기
const fetchProfile = async () => {
    try {
        const response = await api.get('/student-profile')
        if (response.data.success) {
            const user = response.data.data.user
            const student = response.data.data.student

            userProfile.value = {
                name: user?.name || '',
                role: '학생',
                profileImage: user?.profileImageUrl || null,
                school: {
                    name: student?.schoolName || '',
                    type: student?.schoolType || ''
                },
                entryYear: student?.targetYear && student?.grade
                    ? student.targetYear - 3 + student.grade
                    : '',
                grade: student?.grade || ''
            }
        }
    } catch (err) {
        console.error('프로필 로딩 실패:', err)
    }
}

// 성적 데이터 가져오기
const fetchGrades = async () => {
    try {
        const response = await api.get('/student-profile/grades')
        if (response.data.success) {
            const subjectScores = response.data.data.subjectScores || []

            // 디버깅: 전체 데이터 확인
            console.log('[GradeEdit] 전체 subjectScores:', subjectScores.length, '건')
            console.log('[GradeEdit] 카테고리별 분포:', {
                general: subjectScores.filter(s => s.subjectCategory === 'general').length,
                career: subjectScores.filter(s => s.subjectCategory === 'career').length,
                arts: subjectScores.filter(s => s.subjectCategory === 'arts').length
            })

            // 선택된 학년/학기로 필터링
            const year = selectedYear.value
            const sem = selectedSemester.value
            console.log('[GradeEdit] 필터 조건:', { year, sem })
            console.log('[GradeEdit] 필터링 후:', subjectScores.filter(s => s.year === year && s.semester === sem).length, '건')

            // 일반선택과목
            generalSubjects.value = subjectScores
                .filter(s => s.year === year && s.semester === sem && s.subjectCategory === 'general')
                .map(s => ({
                    semester: s.semester,
                    subjectDivision: s.subjectDivision || '',
                    subjectName: s.subjectName || '',
                    credits: s.credits || '',
                    rawScore: s.rawScore || '',
                    subjectAverage: s.subjectAverage || '',
                    standardDeviation: s.standardDeviation || '',
                    achievementLevel: s.achievementLevel || '',
                    totalStudents: s.totalStudents || '',
                    classRank: s.gradeLevel || s.classRank || ''  // gradeLevel 우선 사용
                }))

            // 진로선택과목
            careerSubjects.value = subjectScores
                .filter(s => s.year === year && s.semester === sem && s.subjectCategory === 'career')
                .map(s => ({
                    semester: s.semester,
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
                }))

            // 체육예술과목
            peArtSubjects.value = subjectScores
                .filter(s => s.year === year && s.semester === sem && s.subjectCategory === 'arts')
                .map(s => ({
                    semester: s.semester,
                    subjectDivision: s.subjectDivision || '',
                    subjectName: s.subjectName || '',
                    credits: s.credits || '',
                    achievementLevel: s.achievementLevel || ''
                }))

            // 데이터가 없으면 빈 행 하나 추가
            if (generalSubjects.value.length === 0) {
                generalSubjects.value = [createEmptyGeneralSubject()]
            }
            if (careerSubjects.value.length === 0) {
                careerSubjects.value = [createEmptyCareerSubject()]
            }
            if (peArtSubjects.value.length === 0) {
                peArtSubjects.value = [createEmptyPeArtSubject()]
            }
        }
    } catch (err) {
        console.error('성적 로딩 실패:', err)
    } finally {
        loading.value = false
    }
}

// 빈 과목 생성 헬퍼
const createEmptyGeneralSubject = () => ({
    semester: selectedSemester.value,
    subjectDivision: '',
    subjectName: '',
    credits: '',
    rawScore: '',
    subjectAverage: '',
    standardDeviation: '',
    achievementLevel: '',
    totalStudents: '',
    classRank: ''
})

const createEmptyCareerSubject = () => ({
    semester: selectedSemester.value,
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
})

const createEmptyPeArtSubject = () => ({
    semester: selectedSemester.value,
    subjectDivision: '',
    subjectName: '',
    credits: '',
    achievementLevel: ''
})

onMounted(async () => {
    await fetchProfile()
    await fetchGrades()
    // view 모드가 아니면 편집 모드로 시작
    isEditing.value = !isViewMode.value
})

const handleExcelUpload = () => {
    console.log('엑셀로 성적 업로드')
}

const handleImportFromRecord = () => {
    console.log('생기부 성적 가져오기')
}

const handleDownloadTemplate = () => {
    console.log('생기부 PDF업로드 하기')
}

const handleEdit = () => {
    isEditing.value = !isEditing.value
}

const goToProfileEdit = () => {
    router.push('/student/mypage/edit')
}

const handlePrevious = () => {
    router.push('/my-admission/grade-management')
}

const handleNext = () => {
    console.log('Next')
}
</script>

<style scoped>
.grade-edit-content {
    display: flex;
    flex-direction: column;
    gap: 52px;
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
    border: none;
}

.profile-button--primary {
    background-color: #1144ff;
    color: #ffffff;
}

.profile-button--primary:hover {
    background-color: #0d35cc;
}

.profile-button--secondary {
    background-color: #e3e9ff;
    color: #1144ff;
}

.profile-button--secondary:hover {
    background-color: #d0dcff;
}

.profile-button--success {
    background-color: #d7f8e6;
    color: #12bb80;
}

.profile-button--success:hover {
    background-color: #c0f4d9;
}

.profile-button--outline {
    background-color: #ffffff;
    border: 1px solid #c2c2c2;
    color: #1e1e1e;
}

.profile-button--outline:hover {
    border-color: #8a8a8a;
}

.profile-button-icon {
    width: 24px;
    height: 24px;
}

/* Warning Box */
.warning-box {
    background-color: #fff3f3;
    border: 1px solid #f3dbdb;
    border-radius: 12px;
    padding: 24px;
    display: flex;
    gap: 10px;
    align-items: flex-start;
}

.warning-icon {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    margin-top: 2px;
}

.warning-text {
    font-family: 'Pretendard', sans-serif;
    font-weight: 500;
    font-size: 15px;
    line-height: 1.5;
    letter-spacing: -0.6px;
    color: #e85555;
    margin: 0;
}

/* Content Section */
.content-section {
    display: flex;
    flex-direction: column;
    gap: 40px;
}

/* Grade Accordion */
.grade-accordion {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.accordion-header {
    background-color: #f9f9f9;
    border-radius: 20px;
    padding: 30px 40px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;
    transition: all 0.2s;
}

.accordion-header:hover {
    background-color: #f0f0f0;
}

.accordion-title {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 28px;
    line-height: 1;
    letter-spacing: -1.12px;
    color: #0f0f0f;
    margin: 0;
}

.accordion-icon {
    width: 32px;
    height: 32px;
    transition: transform 0.3s;
}

.accordion-icon.rotated {
    transform: rotate(180deg);
}

.accordion-content {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

/* Subject Section */
.subject-section {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.section-header {
    border-bottom: 1px solid #e8e8e8;
    padding: 10px 0;
}

.section-title {
    font-family: 'Pretendard', sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.3;
    letter-spacing: -0.96px;
    color: #0f0f0f;
    margin: 0;
}


/* Navigation Buttons */
.navigation-buttons {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

/* StudentRecord CSS */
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

.table-input-cell {
    display: flex;
    align-items: center;
    padding: 0px 10px;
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

.table-input:disabled,
.table-select:disabled {
    background-color: #f5f5f5;
    color: #8a8a8a;
    cursor: not-allowed;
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
    resize: none;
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
    color: #0f0f0f;
}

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

/* 데스크톱에서 모바일 폼 숨김 */
.general-subject-form-mobile,
.career-subject-form-mobile,
.pe-arts-form-mobile {
    display: none;
}

/* 모바일 반응형 */
@media (max-width: 768px) {
    .grade-edit-content {
        margin-top: 40px;
        gap: 20px;
    }

    /* Profile Section */
    .profile-section {
        font-family: 'Pretendard', sans-serif;
        padding: 20px;
        border: 1px solid #E8E8E8;
        border-radius: 12px;
        flex-direction: column;
        gap: 20px;
    }

    .profile-left {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 20px;
        width: 100%;
    }

    .profile-avatar {
        width: 72px;
        height: 72px;
        flex-shrink: 0;
    }

    .profile-info-group {
        gap: 12px;
        width: 100%;
    }

    .profile-name-group {
        flex-direction: row;
        align-items: center;
        gap: 16px;
    }

    .profile-name {
        font-family: 'Pretendard', sans-serif;
        font-size: 32px;
        font-weight: 700;
        line-height: 1.3;
        letter-spacing: -1.28px;
        color: #0F0F0F;
    }

    .profile-arrow-icon {
        width: 24px;
        height: 24px;
    }

    .profile-label {
        font-family: 'Pretendard', sans-serif;
        padding: 5px 14px;
        border-radius: 26px;
        font-size: 16px;
        font-weight: 600;
        line-height: 1;
        letter-spacing: -0.64px;
        color: #1144FF;
        background-color: #E3E9FF;
    }

    .profile-school-info {
        flex-wrap: wrap;
        gap: 10px;
    }

    .school-item {
        font-family: 'Pretendard', sans-serif;
        font-size: 18px;
        font-weight: 500;
        line-height: 1.3;
        letter-spacing: -0.72px;
        color: #0F0F0F;
    }

    .separator {
        width: 6px;
        height: 6px;
    }

    /* 모바일에서 버튼 flex-wrap 배치 */
    .profile-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        width: 100%;
    }

    .profile-button {
        justify-content: center;
        padding: 10px 18px 10px 16px;
        font-size: 16px;
        font-weight: 600;
        line-height: 1;
        letter-spacing: -0.64px;
    }

    .profile-button--primary {
        gap: 7px;
        border-radius: 8px;
    }

    .profile-button--secondary {
        gap: 8px;
        border-radius: 6px;
    }

    .profile-button--success {
        gap: 8px;
        border-radius: 6px;
    }

    .profile-button--outline {
        gap: 7px;
        border-radius: 8px;
    }

    .profile-button-icon {
        width: 24px;
        height: 24px;
    }

    /* Warning Box */
    .warning-box {
        font-family: 'Pretendard', sans-serif;
        background-color: #FFF3F3;
        border: 1px solid #F3DBDB;
        border-radius: 12px;
        padding: 16px;
        gap: 10px;
        align-items: center;
    }

    .warning-icon {
        width: 18px;
        height: 18px;
        margin-top: 0;
    }

    .warning-text {
        font-family: 'Pretendard', sans-serif;
        font-size: 15px;
        font-weight: 500;
        line-height: 1.5;
        letter-spacing: -0.6px;
        color: #E85555;
    }

    /* Content Section */
    .content-section {
        gap: 40px;
    }

    /* Grade Accordion */
    .grade-accordion {
        gap: 20px;
    }

    .accordion-header {
        font-family: 'Pretendard', sans-serif;
        background-color: #F9F9F9;
        border-radius: 20px;
        padding: 30px 24px;
    }

    .accordion-title {
        font-family: 'Pretendard', sans-serif;
        font-size: 20px;
        font-weight: 600;
        line-height: 1;
        letter-spacing: -0.8px;
        color: #0F0F0F;
    }

    .accordion-icon {
        width: 32px;
        height: 32px;
    }

    .accordion-content {
        gap: 20px;
    }

    /* Subsection */
    .subsection {
        gap: 20px;
    }

    .subsection-header {
        border-bottom: 1px solid #E8E8E8;
        padding: 10px 0;
    }

    .subsection-title {
        font-family: 'Pretendard', sans-serif;
        font-size: 24px;
        font-weight: 600;
        line-height: 1.3;
        letter-spacing: -0.96px;
        color: #0F0F0F;
    }

    /* 테이블을 세로 폼 레이아웃으로 변경 */
    .subject-table-wrapper {
        width: 100%;
    }

    .subject-grade-table {
        border-top: 2px solid #B1B5BE;
        display: flex;
        flex-direction: column;
    }

    /* 헤더 행 숨김 */
    .subject-header-row {
        display: none;
    }

    /* 데이터 행을 세로 폼으로 변경 */
    .subject-data-row {
        display: flex;
        flex-direction: column;
        padding: 0;
        border-bottom: 1px solid #E8E8E8;
        gap: 0;
    }

    .table-input-cell {
        display: grid;
        grid-template-columns: 119px 1fr;
        align-items: center;
        padding: 0;
        border-bottom: 1px solid #E8E8E8;
        min-height: 60px;
    }

    /* 일반선택과목 라벨 */
    .subsection:nth-of-type(1) .table-input-cell:nth-child(1)::before { content: '학기*'; }
    .subsection:nth-of-type(1) .table-input-cell:nth-child(2)::before { content: '교과*'; }
    .subsection:nth-of-type(1) .table-input-cell:nth-child(3)::before { content: '과목*'; }
    .subsection:nth-of-type(1) .table-input-cell:nth-child(4)::before { content: '단위수*'; }
    .subsection:nth-of-type(1) .table-input-cell:nth-child(5)::before { content: '원점수'; }
    .subsection:nth-of-type(1) .table-input-cell:nth-child(6)::before { content: '과목평균'; }
    .subsection:nth-of-type(1) .table-input-cell:nth-child(7)::before { content: '표준편차'; }
    .subsection:nth-of-type(1) .table-input-cell:nth-child(8)::before { content: '성취도*'; }
    .subsection:nth-of-type(1) .table-input-cell:nth-child(9)::before { content: '수강자수'; }
    .subsection:nth-of-type(1) .table-input-cell:nth-child(10)::before { content: '석차등급*'; }

    /* 진로선택과목 라벨 */
    .subsection:nth-of-type(2) .table-input-cell:nth-child(1)::before { content: '학기*'; }
    .subsection:nth-of-type(2) .table-input-cell:nth-child(2)::before { content: '교과*'; }
    .subsection:nth-of-type(2) .table-input-cell:nth-child(3)::before { content: '과목*'; }
    .subsection:nth-of-type(2) .table-input-cell:nth-child(4)::before { content: '단위수*'; }
    .subsection:nth-of-type(2) .table-input-cell:nth-child(5)::before { content: '원점수'; }
    .subsection:nth-of-type(2) .table-input-cell:nth-child(6)::before { content: '과목평균'; }
    .subsection:nth-of-type(2) .table-input-cell:nth-child(7)::before { content: '성취도*'; }
    .subsection:nth-of-type(2) .table-input-cell:nth-child(8)::before { content: '수강자수'; }
    .subsection:nth-of-type(2) .table-input-cell:nth-child(9)::before { content: 'A'; }
    .subsection:nth-of-type(2) .table-input-cell:nth-child(10)::before { content: 'B'; }
    .subsection:nth-of-type(2) .table-input-cell:nth-child(11)::before { content: 'C'; }

    /* 체육·예술 과목 라벨 */
    .subsection:nth-of-type(3) .table-input-cell:nth-child(1)::before { content: '학기*'; }
    .subsection:nth-of-type(3) .table-input-cell:nth-child(2)::before { content: '교과*'; }
    .subsection:nth-of-type(3) .table-input-cell:nth-child(3)::before { content: '과목*'; }
    .subsection:nth-of-type(3) .table-input-cell:nth-child(4)::before { content: '단위수*'; }
    .subsection:nth-of-type(3) .table-input-cell:nth-child(5)::before { content: '성취도*'; }

    .table-input-cell::before {
        background-color: #F9F9F9;
        padding: 16px 20px;
        font-family: 'Pretendard', sans-serif;
        font-size: 18px;
        font-weight: 600;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0F0F0F;
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        min-height: 60px;
        border-right: 1px solid #E8E8E8;
    }

    .table-input-cell:last-child {
        border-bottom: none;
    }

    .table-input,
    .table-select {
        font-family: 'Pretendard', sans-serif;
        width: 100%;
        height: 52px;
        padding: 16px 20px;
        border: 1px solid #E0E0E0;
        border-radius: 6px;
        font-size: 18px;
        font-weight: 500;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0F0F0F;
        background-color: #FFFFFF;
        box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
        margin: 4px 10px;
    }

    .subject-sum-row {
        display: grid;
        grid-template-columns: 119px 1fr;
        min-height: 72px;
        border-bottom: 1px solid #E8E8E8;
        border-top: 1px solid #E8E8E8;
    }

    .sum-label {
        font-family: 'Pretendard', sans-serif;
        background-color: #F9F9F9;
        padding: 16px 20px;
        font-size: 16px;
        font-weight: 600;
        line-height: 1.5;
        letter-spacing: -0.64px;
        color: #0F0F0F;
        display: flex;
        align-items: center;
        justify-content: center;
        border-right: 1px solid #E8E8E8;
    }

    .sum-value {
        font-family: 'Pretendard', sans-serif;
        background-color: #FFFFFF;
        padding: 16px 20px;
        font-size: 16px;
        font-weight: 600;
        line-height: 1.5;
        letter-spacing: -0.64px;
        color: #0F0F0F;
        display: flex;
        align-items: center;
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

    /* PC 테이블 숨김, 모바일 폼 표시 */
    .general-subject-table-pc,
    .career-subject-table-pc,
    .pe-arts-table-pc {
        display: none;
    }

    .general-subject-form-mobile,
    .career-subject-form-mobile,
    .pe-arts-form-mobile {
        display: flex;
        flex-direction: column;
    }

    /* 모바일 폼 스타일 */
    .form-row-mobile {
        display: flex;
        align-items: flex-start;
        padding: 10px 0;
    }

    .form-label-mobile {
        width: 120px;
        font-family: 'Pretendard', sans-serif;
        font-size: 18px;
        font-weight: 600;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: left;
        padding: 16px 0;
        flex-shrink: 0;
    }

    .form-input-wrapper-mobile {
        flex: 1;
        display: flex;
        flex-direction: column;
    }

    .form-input-mobile,
    .form-select-mobile {
        width: 100%;
        height: 52px;
        font-family: 'Pretendard', sans-serif;
        font-size: 18px;
        font-weight: 500;
        line-height: 1;
        letter-spacing: -0.72px;
        padding: 16px 20px;
        border: 1px solid #e0e0e0;
        border-radius: 6px;
        background-color: #ffffff;
        color: #0f0f0f;
        box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
        text-align: left;
    }

    .form-input-mobile::placeholder {
        color: #8a8a8a;
    }

    .form-select-mobile {
        width: 153px;
        appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M5 7.5L10 12.5L15 7.5' stroke='%238A8A8A' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: right 20px center;
    }

    .mobile-subject-card {
        border-bottom: 2px solid #1144FF;
        margin-bottom: 20px;
        padding-bottom: 10px;
    }

    .mobile-subject-card:last-of-type {
        border-bottom: none;
        margin-bottom: 10px;
    }

    .form-input-mobile:disabled,
    .form-select-mobile:disabled {
        background-color: #f5f5f5;
        color: #666;
        cursor: not-allowed;
    }

    .form-sum-row-mobile {
        padding: 10px 0;
    }

    .form-sum-row-mobile .form-label-mobile {
        font-weight: 500;
    }

    .form-value-mobile {
        flex: 1;
        font-family: 'Pretendard', sans-serif;
        font-size: 18px;
        font-weight: 500;
        line-height: 1;
        letter-spacing: -0.72px;
        color: #0f0f0f;
        text-align: left;
        padding: 16px 0;
    }

    /* 세부능력 및 특기사항 textarea */
    .form-textarea-row-mobile {
        flex-direction: column;
        align-items: flex-start;
        padding: 10px 0;
    }

    .form-textarea-row-mobile .form-label-mobile {
        width: 100%;
        text-align: left;
        padding: 16px 0;
    }

    .form-textarea-row-mobile .form-input-wrapper-mobile {
        width: 100%;
    }

    .form-textarea-mobile {
        width: 100%;
        height: 110px;
        font-family: 'Pretendard', sans-serif;
        font-size: 18px;
        font-weight: 500;
        line-height: 1;
        letter-spacing: -0.72px;
        padding: 16px 20px;
        border: 1px solid #e0e0e0;
        border-radius: 6px;
        background-color: #ffffff;
        color: #0f0f0f;
        box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
        text-align: left;
        resize: none;
    }

    .form-textarea-mobile::placeholder {
        color: #8a8a8a;
    }
}
</style>
