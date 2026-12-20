<template>
  <Layout>
    <div class="target-university-container">
      <!-- 배치표 보기 옵션 선택 (최상단) -->
      <div class="view-options-section">
        <h2 class="section-title">배치표 보기 옵션</h2>
        <div class="checkbox-cards-container">
          <!-- 내 선택 대학 보기 -->
          <div
            :class="[
              'checkbox-card',
              { active: selectedViewOption === 'mySelection' },
            ]"
            @click="handleViewOptionChange('mySelection')"
          >
            <div class="card-checkbox-wrapper">
              <RadioCheckbox
                :modelValue="selectedViewOption === 'mySelection'"
                @update:modelValue="handleViewOptionChange('mySelection')"
              />
              <span class="card-title">내 선택 대학 보기</span>
            </div>
            <div class="card-description-box">
              <p class="card-description">
                관심 대학을 담아 '나의 대학서랍'에서<br />
                학교별로 AI리포트 무료·유료 분석을 실행하세요.
              </p>
            </div>
          </div>

          <!-- 내 성적대 추천받기 -->
          <div
            :class="[
              'checkbox-card',
              { active: selectedViewOption === 'recommendation' },
            ]"
            @click="handleViewOptionChange('recommendation')"
          >
            <div class="card-checkbox-wrapper">
              <RadioCheckbox
                :modelValue="selectedViewOption === 'recommendation'"
                @update:modelValue="handleViewOptionChange('recommendation')"
              />
              <span class="card-title">내 성적대 추천받기</span>
            </div>
            <div class="card-description-box">
              <p class="card-description">
                내 점수와 가장 가까운 대학만 보여줍니다(±0.5등급)<br />
                지역/전공/전형유형 필터 적용
              </p>
            </div>
          </div>

          <!-- 확장보기 -->
          <div
            :class="[
              'checkbox-card',
              { active: selectedViewOption === 'expanded' },
            ]"
            @click="handleViewOptionChange('expanded')"
          >
            <div class="card-checkbox-wrapper">
              <RadioCheckbox
                :modelValue="selectedViewOption === 'expanded'"
                @update:modelValue="handleViewOptionChange('expanded')"
              />
              <span class="card-title">확장보기</span>
            </div>
            <div class="card-description-box">
              <p class="card-description">
                전형 구조상 실기로 결과를 뒤집을 수 있는<br />
                학교까지 포함하는 도전 가능성 탐색
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- 목표 대학 선택 헤더 (내 선택 대학 보기만) -->
      <div v-if="selectedViewOption === 'mySelection'" class="section-wrapper">
        <div class="section-header">
          <h2 class="section-title">목표 대학 선택</h2>
          <div class="header-actions">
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
          </div>
        </div>
      </div>

      <!-- 필터 드롭다운 영역 (항상 표시, recommendation/expanded는 일부 필터만 활성화) -->
      <div class="filter-dropdown-area" :class="{ 'filter-limited': selectedViewOption !== 'mySelection' }">
          <!-- 가나다군 필터 (정시 전용, mySelection에서만 활성화) -->
          <div v-if="admissionType === 'regular'" class="filter-column" :class="{ 'filter-disabled': selectedViewOption !== 'mySelection' }">
            <div
              class="filter-header-item"
              @click="selectedViewOption === 'mySelection' && toggleFilter('admissionGroup')"
            >
              <div class="filter-header-content">
                <span class="filter-label">가나다군</span>
                <span v-if="selectedAdmissionGroup" class="selected-badge"
                  >선택됨</span
                >
              </div>
              <img
                src="@/assets/icons/icon-loading.svg"
                alt="Toggle"
                class="toggle-icon"
              />
            </div>
            <div class="filter-content-item">
              <!-- 선택된 가나다군 표시 -->
              <div v-if="selectedAdmissionGroup" class="selected-filters">
                <div class="selected-chip">
                  <span>{{ selectedAdmissionGroup }}</span>
                  <button
                    @click="selectedAdmissionGroup = null"
                    class="remove-btn"
                  >
                    <img
                      src="@/assets/icons/icon-close-white.svg"
                      alt="Remove"
                      class="close-icon"
                    />
                  </button>
                </div>
              </div>
              <!-- 가나다군 리스트 -->
              <div class="filter-list">
                <div
                  v-for="group in admissionGroups"
                  :key="group"
                  class="filter-list-item"
                  :class="{ selected: group === selectedAdmissionGroup }"
                  @click="selectedAdmissionGroup = group"
                >
                  {{ group }}
                </div>
              </div>
            </div>
          </div>

          <!-- 지역 필터 -->
          <div class="filter-column">
            <div class="filter-header-item" @click="toggleFilter('region')">
              <div class="filter-header-content">
                <span class="filter-label">지역</span>
                <span v-if="selectedRegions.length > 0" class="selected-badge"
                  >선택됨</span
                >
              </div>
              <img
                src="@/assets/icons/icon-loading.svg"
                alt="Toggle"
                class="toggle-icon"
              />
            </div>
            <div class="filter-content-item">
              <!-- 선택된 지역 표시 -->
              <div v-if="selectedRegions.length > 0" class="selected-filters">
                <div
                  v-for="region in selectedRegions"
                  :key="region"
                  :class="[
                    'selected-chip',
                    isCapitalRegion(region) ? '' : 'red',
                  ]"
                >
                  <span>{{ region }}</span>
                  <button @click="removeRegion(region)" class="remove-btn">
                    <img
                      src="@/assets/icons/icon-close-white.svg"
                      alt="Remove"
                      class="close-icon"
                    />
                  </button>
                </div>
              </div>
              <!-- 지역 리스트 -->
              <div class="filter-list">
                <div
                  v-for="region in regions"
                  :key="region"
                  class="filter-list-item"
                  @click="selectRegion(region)"
                >
                  {{ region }}
                </div>
              </div>
            </div>
          </div>

          <!-- 대학명 필터 -->
          <div class="filter-column">
            <div class="filter-header-item" @click="toggleFilter('university')">
              <div class="filter-header-content">
                <span class="filter-label">대학명</span>
              </div>
              <img
                src="@/assets/icons/icon-loading.svg"
                alt="Toggle"
                class="toggle-icon"
              />
            </div>
            <div class="filter-content-item">
              <!-- 검색창 -->
              <div class="search-wrapper">
                <input
                  type="text"
                  v-model="universitySearch"
                  placeholder="대학명으로 검색하기"
                  class="search-input"
                />
                <img
                  src="@/assets/icons/icon-search.svg"
                  alt="Search"
                  class="search-icon"
                />
              </div>
              <!-- 대학 리스트 -->
              <div class="filter-list">
                <div
                  v-for="university in filteredUniversities"
                  :key="university.id"
                  class="filter-list-item"
                  :class="{
                    selected: university.id === selectedUniversityId,
                    'item-disabled': !isUniversityRecommended(university.name)
                  }"
                  @click="isUniversityRecommended(university.name) && (selectedUniversity = university.name, selectedUniversityId = university.id)"
                >
                  {{ university.name }}
                </div>
              </div>
            </div>
          </div>

          <!-- 전공 필터 -->
          <div class="filter-column">
            <div class="filter-header-item" @click="toggleFilter('major')">
              <div class="filter-header-content">
                <span class="filter-label">전공</span>
                <span v-if="selectedMajor" class="selected-badge">선택됨</span>
              </div>
              <img
                src="@/assets/icons/icon-loading.svg"
                alt="Toggle"
                class="toggle-icon"
              />
            </div>
            <div class="filter-content-item">
              <!-- 검색창 -->
              <div class="search-wrapper">
                <input
                  type="text"
                  v-model="majorSearch"
                  placeholder="전공명으로 검색하기"
                  class="search-input"
                  :disabled="!selectedUniversityId"
                />
                <img
                  src="@/assets/icons/icon-search.svg"
                  alt="Search"
                  class="search-icon"
                />
              </div>
              <!-- 선택된 전공 표시 -->
              <div v-if="selectedMajor" class="selected-filters">
                <div class="selected-chip">
                  <span>{{ selectedMajor }}</span>
                  <button
                    @click="
                      selectedMajor = null;
                      selectedMajorId = null;
                      selectedAdmissionType = null;
                    "
                    class="remove-btn"
                  >
                    <img
                      src="@/assets/icons/icon-close-white.svg"
                      alt="Remove"
                      class="close-icon"
                    />
                  </button>
                </div>
              </div>
              <!-- 안내 메시지 -->
              <div v-if="!selectedUniversityId" class="filter-placeholder">
                <p>대학을 먼저 선택해주세요</p>
              </div>
              <!-- 전공 리스트 -->
              <div v-else class="filter-list">
                <div
                  v-for="dept in filteredMajors"
                  :key="dept.id"
                  class="filter-list-item"
                  :class="{ selected: dept.id === selectedMajorId }"
                  @click="
                    selectedMajor = dept.name;
                    selectedMajorId = dept.id;
                  "
                >
                  {{ dept.name }}
                </div>
              </div>
            </div>
          </div>

          <!-- 전형유형 필터 -->
          <div class="filter-column">
            <div
              class="filter-header-item"
              @click="toggleFilter('admissionType')"
            >
              <div class="filter-header-content">
                <span class="filter-label">전형유형</span>
                <span v-if="selectedAdmissionType" class="selected-badge"
                  >선택됨</span
                >
              </div>
              <img
                src="@/assets/icons/icon-loading.svg"
                alt="Toggle"
                class="toggle-icon"
              />
            </div>
            <div class="filter-content-item">
              <!-- 검색창 -->
              <div class="search-wrapper">
                <input
                  type="text"
                  v-model="admissionTypeSearch"
                  placeholder="전형명으로 검색하기"
                  class="search-input"
                  :disabled="!selectedMajorId"
                />
                <img
                  src="@/assets/icons/icon-search.svg"
                  alt="Search"
                  class="search-icon"
                />
              </div>
              <!-- 선택된 전형유형 표시 -->
              <div v-if="selectedAdmissionType" class="selected-filters">
                <div class="selected-chip">
                  <span>{{ selectedAdmissionType }}</span>
                  <button
                    @click="selectedAdmissionType = null"
                    class="remove-btn"
                  >
                    <img
                      src="@/assets/icons/icon-close-white.svg"
                      alt="Remove"
                      class="close-icon"
                    />
                  </button>
                </div>
              </div>
              <!-- 안내 메시지 -->
              <div v-if="!selectedMajorId" class="filter-placeholder">
                <p>전공을 먼저 선택해주세요</p>
              </div>
              <!-- 전형유형 리스트 -->
              <div v-else class="filter-list">
                <div
                  v-for="type in filteredAdmissionTypes"
                  :key="type"
                  class="filter-list-item"
                  :class="{ selected: type === selectedAdmissionType }"
                  @click="selectAdmissionType(type)"
                >
                  {{ type }}
                </div>
              </div>
            </div>
          </div>
        </div>

      <!-- 선택 대학 섹션 (내 선택 대학 보기만) -->
      <div v-if="selectedViewOption === 'mySelection'" class="selected-universities-section">
        <!-- 헤더 -->
        <div class="section-header-simple">
          <h2 class="section-title">선택 대학</h2>
        </div>

        <!-- 선택 대학 테이블 -->
        <div class="selected-universities-table">
          <!-- 테이블 헤더 -->
          <div class="table-header">
            <div class="table-header-cell" style="flex: 1">지역</div>
            <div class="table-header-cell" style="flex: 1">대학명</div>
            <div class="table-header-cell" style="flex: 1">전공명</div>
            <div class="table-header-cell" style="flex: 1">전형명</div>
            <div class="table-header-cell" style="width: 120px">삭제</div>
          </div>

          <!-- 빈 상태 -->
          <div
            v-if="selectedUniversitiesList.length === 0"
            class="empty-table-state"
          >
            <p>선택된 대학이 없습니다.</p>
            <p class="empty-table-hint">위에서 목표 대학을 선택해주세요.</p>
          </div>

          <!-- 테이블 데이터 -->
          <div
            v-for="(university, index) in selectedUniversitiesList"
            :key="index"
            class="table-row"
          >
            <div class="table-cell" style="flex: 1">
              {{ university.region }}
            </div>
            <div class="table-cell" style="flex: 1">{{ university.name }}</div>
            <div class="table-cell" style="flex: 1">{{ university.major }}</div>
            <div class="table-cell" style="flex: 1">
              {{ university.admissionName }}
            </div>
            <div class="table-cell" style="width: 120px">
              <button class="delete-btn" @click="deleteUniversity(index)">
                <img
                  src="@/assets/icons/icon-close.svg"
                  alt="Delete"
                  class="delete-icon"
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 성적 배치표 한눈에 보기 섹션 -->
      <div class="placement-overview-section">
        <div class="section-header-with-toggle" @click="togglePlacementSection">
          <h2 class="section-title">성적 배치표 한눈에 보기</h2>
          <button class="toggle-btn">
            <img
              src="@/assets/icons/icon-arrow-up.svg"
              alt="Toggle"
              :class="['toggle-icon-img', { rotated: isPlacementExpanded }]"
            />
          </button>
        </div>

        <!-- 대학 성적 배치표 섹션 제목 -->
        <div v-show="isPlacementExpanded" class="grade-section-title-wrapper">
          <h3 class="grade-section-title">대학 성적 배치표</h3>
        </div>

        <!-- 그래프 + 레이블 영역 -->
        <div v-show="isPlacementExpanded" class="chart-and-legend-wrapper">
          <!-- 그래프 이미지 영역 (이미지 넣을 자리) -->
          <div class="chart-graph-area">
            <img
              src="@/assets/placeholder.svg"
              alt="성적 배치표 그래프"
              class="chart-graph-img"
            />
          </div>

          <!-- 레이블 박스 -->
          <div class="legend-box">
            <div class="legend-item">
              <div class="legend-color-box color-green"></div>
              <span class="legend-name">원활</span>
              <span class="legend-percent">70% 이상</span>
            </div>
            <div class="legend-item">
              <div class="legend-color-box color-blue"></div>
              <span class="legend-name">적정</span>
              <span class="legend-percent">40~69%</span>
            </div>
            <div class="legend-item">
              <div class="legend-color-box color-yellow"></div>
              <span class="legend-name">가능</span>
              <span class="legend-percent">20~39%</span>
            </div>
            <div class="legend-item">
              <div class="legend-color-box color-orange"></div>
              <span class="legend-name">불안</span>
              <span class="legend-percent">10~19%</span>
            </div>
            <div class="legend-item">
              <div class="legend-color-box color-red"></div>
              <span class="legend-name">위험</span>
              <span class="legend-percent">10% 미만</span>
            </div>
          </div>
        </div>

        <!-- 안내 문구 박스 -->
        <div v-show="isPlacementExpanded" class="info-notice-box">
          <p class="info-notice-title">
            본 배치표는 성적 기반 객관적 결과만 제공합니다.
          </p>
          <p class="info-notice-text">
            학년별 가중치(3:4:3 / 전학년 동등 등), 과목 반영 범위(주요교과만 /
            전과목 반영), 비교과(출결·봉사 반영 여부)는
            <strong>전년도 합격생의 내신등급(상위/평균/하위)</strong>에 따라
            계산되었습니다.
          </p>
          <p class="info-notice-text">
            학생부 종합의 정성적 평가(세특 · 자율 · 진로 등)는
            <strong>학교별 AI 리포트 분석</strong>을 참고하거나,
            <span class="highlight-blue-text"
              >미대입시 플랫폼 전문 강사와 상담하세요!</span
            >
          </p>
        </div>

        <!-- 성적 미입력 안내 -->
        <div
          v-show="isPlacementExpanded && !hasStudentGrade"
          class="grade-notice-box"
        >
          <p class="grade-notice-text">
            <strong>성적 데이터가 입력되지 않았습니다.</strong><br />
            생활기록부를 업로드하면 대학별 맞춤 성적 분석 결과를 확인할 수
            있습니다.
          </p>
          <button
            class="grade-upload-btn"
            @click="router.push('/ai/student-record-register')"
          >
            생활기록부 등록하기
          </button>
        </div>

        <!-- 배치표 테이블 - 수시 -->
        <div
          v-show="isPlacementExpanded && admissionType === 'early'"
          class="placement-table-wrapper"
          @scroll="handlePlacementScroll"
        >
          <table class="placement-table placement-table-early">
            <thead>
              <tr>
                <th class="th-select">선택</th>
                <th class="th-university">대학명</th>
                <th class="th-department">학과</th>
                <th class="th-admission-type">전형유형</th>
                <th class="th-prev-recruit">전년도<br />모집인원</th>
                <th class="th-recruit">모집인원</th>
                <th class="th-prev-ratio">전년도<br />경쟁률</th>
                <th class="th-element-ratio">전형 요소 비율</th>
                <th class="th-eval-item">주요 평가 항목</th>
                <th class="th-prev-pass">
                  전년도 합격선<br /><span class="th-sub">(상/평균/하한)</span>
                </th>
                <th class="th-my-grade">
                  내성적<br /><span class="th-sub">(등급)</span>
                </th>
                <th class="th-diff">
                  차이<br /><span class="th-sub">(±등급)</span>
                </th>
                <th class="th-pass-level">합격단계</th>
                <th class="th-skill">실기반영여부</th>
                <th class="th-min-score">최저학력</th>
                <th class="th-note">비고</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, idx) in placementTableData" :key="idx">
                <td class="td-select">
                  <Checkbox v-model="item.selected" />
                </td>
                <td class="td-university">{{ item.university }}</td>
                <td class="td-department">{{ item.department }}</td>
                <td class="td-admission-type">{{ item.admissionType }}</td>
                <td class="td-prev-recruit">{{ item.prevRecruit }}</td>
                <td class="td-recruit">{{ item.recruit }}</td>
                <td class="td-prev-ratio">{{ item.prevRatio }}</td>
                <td class="td-element-ratio">{{ item.elementRatio }}</td>
                <td class="td-eval-item">{{ item.evalItem }}</td>
                <td class="td-prev-pass">{{ item.prevPass }}</td>
                <td class="td-my-grade">{{ item.myGrade }}</td>
                <td class="td-diff">{{ item.diff }}</td>
                <td
                  :class="['td-pass-level', getPassLevelClass(item.passLevel)]"
                >
                  {{ item.passLevel }}
                </td>
                <td class="td-skill">{{ item.skill }}</td>
                <td class="td-min-score">{{ item.minScore }}</td>
                <td class="td-note">{{ item.note }}</td>
              </tr>
              <!-- 로딩 표시 -->
              <tr v-if="placementPagination.loading" class="loading-row">
                <td colspan="16" class="td-loading">데이터 불러오는 중...</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 배치표 테이블 - 정시 -->
        <div
          v-show="isPlacementExpanded && admissionType === 'regular'"
          class="placement-table-wrapper"
          @scroll="handlePlacementScroll"
        >
          <table class="placement-table placement-table-regular">
            <thead>
              <tr>
                <th class="th-select">선택</th>
                <th class="th-group">군</th>
                <th class="th-university">대학명</th>
                <th class="th-department">학과</th>
                <th class="th-admission-name">학교별<br />전형명</th>
                <th class="th-admission-type">전형유형</th>
                <th class="th-prev-recruit">전년도<br />모집인원</th>
                <th class="th-recruit">모집인원</th>
                <th class="th-prev-ratio">전년도<br />경쟁률</th>
                <th class="th-element-ratio">전형 요소 비율</th>
                <th class="th-actual-ratio">실질<br />반영비</th>
                <th class="th-practical-subject">실기과목</th>
                <th class="th-prev-pass-score">전년도<br />합격생 환산점</th>
                <th class="th-percentile">백분위<br />표준점수</th>
                <th class="th-english-grade">영어등급</th>
                <th class="th-pass-score">합격생<br />환산점수</th>
                <th class="th-my-score">내환산<br />점수</th>
                <th class="th-score-diff">점수차이<br /><span class="th-sub">(±)</span></th>
                <th class="th-pass-level">합격<br />단계</th>
                <th class="th-non-practical">비실기<br />여부</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, idx) in placementTableData" :key="idx">
                <td class="td-select">
                  <Checkbox v-model="item.selected" />
                </td>
                <td :class="['td-group', getGroupClass(item.group)]">{{ item.group }}</td>
                <td class="td-university">{{ item.university }}</td>
                <td class="td-department">{{ item.department }}</td>
                <td class="td-admission-name">{{ item.admissionName }}</td>
                <td class="td-admission-type">{{ item.admissionType }}</td>
                <td class="td-prev-recruit">{{ item.prevRecruit }}</td>
                <td class="td-recruit">{{ item.recruit }}</td>
                <td class="td-prev-ratio">{{ item.prevRatio }}</td>
                <td class="td-element-ratio">{{ item.elementRatio }}</td>
                <td class="td-actual-ratio">{{ item.actualRatio || '-' }}</td>
                <td class="td-practical-subject">{{ item.practicalSubject }}</td>
                <td class="td-prev-pass-score">{{ item.prevPassScore }}</td>
                <td class="td-percentile">{{ item.percentile }}</td>
                <td class="td-english-grade">{{ item.englishGrade }}</td>
                <td class="td-pass-score">{{ item.passScore }}</td>
                <td class="td-my-score">{{ item.myScore }}</td>
                <td class="td-score-diff">{{ item.scoreDiff }}</td>
                <td :class="['td-pass-level', getPassLevelClass(item.passLevel)]">{{ item.passLevel }}</td>
                <td class="td-non-practical">{{ item.nonPractical || '-' }}</td>
              </tr>
              <!-- 로딩 표시 -->
              <tr v-if="placementPagination.loading" class="loading-row">
                <td colspan="20" class="td-loading">데이터 불러오는 중...</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 나의 대학서랍 가기 버튼 -->
        <div v-show="isPlacementExpanded" class="go-drawer-btn-wrapper">
          <button class="go-drawer-btn" @click="handleGoToDrawer">
            나의 대학서랍 가기
          </button>
        </div>

        <!-- 이전/다음 버튼 -->
        <div class="nav-btn-wrapper">
          <Button
            :padding="'10px 18px 10px 15px'"
            :fontSize="24"
            :fontWeight="600"
            backgroundColor="#FFFFFF"
            textColor="#1144FF"
            borderColor="#1144FF"
            borderStyle="solid"
            borderWidth="1px"
            borderRadius="6px"
            iconPosition="left"
            iconType="arrow"
            iconColor="blue"
            @click="router.push('/ai/student-record-register')"
          >
            이전으로
          </Button>
          <Button
            :padding="'10px 15px 10px 18px'"
            :fontSize="24"
            :fontWeight="600"
            backgroundColor="#FFFFFF"
            textColor="#1144FF"
            borderColor="#1144FF"
            borderStyle="solid"
            borderWidth="1px"
            borderRadius="6px"
            iconPosition="right"
            iconType="arrow"
            iconColor="blue"
            @click="handleGoToDrawer"
          >
            다음으로
          </Button>
        </div>
      </div>
    </div>

    <!-- 생기부 필요 안내 모달 -->
    <div v-if="showRecordRequiredModal" class="modal-overlay" @click.self="showRecordRequiredModal = false">
      <div class="modal-content">
        <div class="modal-body">
          <p class="modal-text">
            선택하신 전형은 생활기록부 정보가 함께 필요합니다.<br /><br />
            현재 생활기록부가 등록되어 있지 않아<br />
            합격예측 분석을 진행할 수 없습니다.<br /><br />
            생활기록부 등록 후 다시 분석해 주세요.
          </p>
        </div>
        <div class="modal-actions">
          <button class="modal-btn modal-btn-secondary" @click="handleLaterRegister">
            나중에 등록
          </button>
          <button class="modal-btn modal-btn-primary" @click="handleGoToRecordRegister">
            생기부 등록하기
          </button>
        </div>
      </div>
    </div>

    <!-- viewOption 변경 시 생기부 필요 안내 모달 -->
    <div v-if="showViewOptionRecordModal" class="modal-overlay" @click.self="handleViewOptionClose">
      <div class="modal-content">
        <div class="modal-body">
          <h3 class="modal-title">생활기록부 등록이 필요해요</h3>
          <p class="modal-text">
            [내 선택대학 보기]를 선택하면<br />
            생활기록부 등록 없이 배치표를 확인할 수 있지만,<br /><br />
            성적 기반 추천 배치표 보기 및 리포트 분석 이용을 위해서는<br />
            ①생활기록부 등록이 필요합니다.
          </p>
        </div>
        <div class="modal-actions">
          <button class="modal-btn modal-btn-secondary" @click="handleViewOptionClose">
            닫기
          </button>
          <button class="modal-btn modal-btn-primary" @click="handleViewOptionGoToRecord">
            생기부 등록하기
          </button>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script setup>
import { ref, onMounted, computed, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import Layout from "./Layout.vue";
import Button from "@/components/common/Button.vue";
import RadioCheckbox from "@/components/common/RadioCheckbox.vue";
import Checkbox from "@/components/common/Checkbox.vue";
import api from "@/utils/api";

const router = useRouter();
const route = useRoute();
const loading = ref(false);

// 수시/정시 구분 (query parameter에서 읽음)
const admissionType = computed(() => route.query.type || "early");

// 생기부/실기 구분 (query parameter에서 읽음)
const admissionSubType = computed(() => route.query.subType || "record");

// 필터 데이터 (API에서 로드)
const regions = ref([]);
const universities = ref([]);
const departments = ref([]); // 선택된 대학의 학과 목록
const admissionTypes = ref([]);

// 선택된 필터
const selectedRegions = ref([]);
const selectedMajor = ref(null); // 단일 선택
const selectedMajorId = ref(null);
const selectedAdmissionType = ref(null); // 단일 선택
const selectedUniversity = ref(null);
const selectedUniversityId = ref(null);
const selectedAdmissionGroup = ref(null); // 가나다군 (정시 전용)

// 가나다군 옵션 (정시 전용)
const admissionGroups = ["가군", "나군", "다군"];

// 생기부 필요 모달 상태
const showRecordRequiredModal = ref(false);
const recordRequiredUniversities = ref([]); // 생기부 필요한 대학 목록
const needsRecordTab = ref(false); // 생기부 등록 탭 필요 여부

// viewOption 변경 시 생기부 필요 모달 상태
const showViewOptionRecordModal = ref(false);
const hasRecordRegistration = ref(false); // 생기부 등록 여부

// 검색어
const universitySearch = ref("");
const majorSearch = ref("");
const admissionTypeSearch = ref("");

// 필터 토글 상태
const openFilter = ref(null);

// 선택된 대학 목록 (API에서 로드)
const selectedUniversitiesList = ref([]);

// 필터된 대학 목록
const filteredUniversities = computed(() => {
  let list = universities.value;
  if (selectedRegions.value.length > 0) {
    list = list.filter((u) => selectedRegions.value.includes(u.region));
  }
  if (universitySearch.value) {
    const search = universitySearch.value.toLowerCase();
    list = list.filter((u) => u.name.toLowerCase().includes(search));
  }
  return list;
});

// 추천 모드에서 성적 범위에 맞는 대학 이름 목록 (배치표 데이터 기반)
const recommendedUniversityNames = computed(() => {
  if (selectedViewOption.value === 'mySelection') {
    return new Set(); // mySelection 모드에서는 빈 Set (isUniversityRecommended에서 별도 처리)
  }
  // 배치표 데이터에서 대학명 추출
  return new Set(placementTableData.value.map(item => item.university));
});

// 대학이 추천 범위에 있는지 확인
const isUniversityRecommended = (universityName) => {
  // mySelection 모드에서는 모든 대학 활성화
  if (selectedViewOption.value === 'mySelection') {
    return true;
  }
  // 학생 성적이 없으면 모든 대학 활성화 (필터링 불가)
  if (!hasStudentGrade.value) {
    return true;
  }
  // 배치표 데이터 로딩 중이면 모든 대학 활성화
  if (placementPagination.value.loading && placementTableData.value.length === 0) {
    return true;
  }
  // 배치표에 해당 대학이 있으면 활성화
  return recommendedUniversityNames.value.has(universityName);
};

// 필터된 전공 목록 (선택된 대학의 학과)
const filteredMajors = computed(() => {
  let list = departments.value;
  if (majorSearch.value) {
    const search = majorSearch.value.toLowerCase();
    list = list.filter((d) => d.name.toLowerCase().includes(search));
  }
  return list;
});

// 필터된 전형유형 목록
const filteredAdmissionTypes = computed(() => {
  let list = admissionTypes.value;
  if (admissionTypeSearch.value) {
    const search = admissionTypeSearch.value.toLowerCase();
    list = list.filter((t) => t.toLowerCase().includes(search));
  }
  return list;
});

// API: 지역 목록 조회 (커트라인 데이터가 있는 대학의 지역만)
const fetchRegions = async () => {
  try {
    const params = {
      admissionCategory: admissionType.value // 수시(early) or 정시(regular) 커트라인 있는 대학의 지역만
    };
    const response = await api.get("/universities/regions", { params });
    if (response.data?.success) {
      regions.value = response.data.data;
    }
  } catch (err) {
    console.error("지역 목록 조회 실패:", err);
    regions.value = [
      "서울",
      "경기",
      "인천",
      "강원",
      "대전",
      "대구",
      "부산",
      "경북",
    ];
  }
};

// API: 대학 목록 조회 (커트라인 데이터가 있는 대학만)
const fetchUniversities = async () => {
  try {
    const params = {
      admissionCategory: admissionType.value // 수시(early) or 정시(regular) 커트라인 있는 대학만
    };
    if (selectedRegions.value.length === 1) {
      params.region = selectedRegions.value[0];
    }
    const response = await api.get("/universities", { params });
    if (response.data?.success) {
      universities.value = response.data.data;
    }
  } catch (err) {
    console.error("대학 목록 조회 실패:", err);
  }
};

// API: 선택된 대학의 학과 목록 조회 (커트라인 데이터가 있는 학과만)
const fetchDepartments = async (universityId) => {
  if (!universityId) {
    departments.value = [];
    return;
  }
  try {
    const params = {
      admissionCategory: admissionType.value // 수시(early) or 정시(regular) 커트라인 있는 학과만
    };
    const response = await api.get(`/universities/${universityId}/departments`, { params });
    if (response.data?.success) {
      departments.value = response.data.data;
    }
  } catch (err) {
    console.error("학과 목록 조회 실패:", err);
    departments.value = [];
  }
};

// API: 대학+전공별 전형유형 목록 조회 (커트라인 데이터가 있는 전형만)
const fetchAdmissionTypesByDepartment = async (universityId, departmentId) => {
  if (!universityId || !departmentId) {
    admissionTypes.value = [];
    return;
  }
  try {
    const params = {
      admissionCategory: admissionType.value // 수시(early) or 정시(regular) 커트라인 있는 전형만
    };
    const response = await api.get(
      `/universities/${universityId}/departments/${departmentId}/admission-types`,
      { params }
    );
    if (response.data?.success) {
      admissionTypes.value = response.data.data;
    }
  } catch (err) {
    console.error("전형유형 목록 조회 실패:", err);
    admissionTypes.value = [];
  }
};

// API: 선택된 대학 목록 조회 (admissionCategory + admissionSubType으로 필터링)
const fetchTargetUniversities = async () => {
  try {
    const params = {
      admissionCategory: admissionType.value, // 수시(early) or 정시(regular)
      admissionSubType: admissionSubType.value // 생기부(record) or 실기(practical)
    };
    const response = await api.get("/target-universities", { params });
    if (response.data?.success) {
      selectedUniversitiesList.value = response.data.data.universities.map(
        (u) => ({
          id: u.id,
          region: u.region || "-",
          name: u.universityName,
          major: u.department || "-",
          admissionName: u.admissionType || "-",
        }),
      );
    }
  } catch (err) {
    console.error("목표대학 목록 조회 실패:", err);
  }
};

// 지역 선택 변경 시 대학 목록 다시 로드
watch(selectedRegions, () => {
  fetchUniversities();
  // 대학 선택 초기화
  selectedUniversity.value = null;
  selectedUniversityId.value = null;
  departments.value = [];
  selectedMajor.value = null;
  selectedMajorId.value = null;
  selectedAdmissionType.value = null;
});

// 대학 선택 변경 시 학과 목록 로드
watch(selectedUniversityId, (newId) => {
  fetchDepartments(newId);
  // 전공 선택 초기화
  selectedMajor.value = null;
  selectedMajorId.value = null;
  selectedAdmissionType.value = null;
  admissionTypes.value = [];
});

// 전공 선택 변경 시 전형유형 목록 로드
watch(selectedMajorId, (newDeptId) => {
  if (newDeptId && selectedUniversityId.value) {
    fetchAdmissionTypesByDepartment(selectedUniversityId.value, newDeptId);
  } else {
    admissionTypes.value = [];
  }
  selectedAdmissionType.value = null;
});

// 초기 데이터 로드
onMounted(async () => {
  // 필수 쿼리 파라미터 검증
  if (!route.query.type || !route.query.subType) {
    router.push('/ai/early-admission');
    return;
  }

  loading.value = true;
  // 기본 데이터 먼저 로드 (전형유형은 전공 선택 시 동적 로드)
  await Promise.all([fetchRegions(), fetchUniversities()]);
  // 목표대학 목록 로드 후 배치표 로드 (순서 중요)
  await fetchTargetUniversities();
  await fetchPlacementTable();
  loading.value = false;
});

// 성적 배치표 한눈에 보기 섹션
const isPlacementExpanded = ref(true);
const selectedViewOption = ref("mySelection"); // 'mySelection', 'recommendation', 'expanded'

// 대학 성적 배치표 데이터
const placementTableData = ref([]);
const hasStudentGrade = ref(false); // 학생 성적 데이터 존재 여부

// 무한 스크롤 관련 상태
const placementPagination = ref({
  offset: 0,
  limit: 50,
  hasMore: true,
  loading: false
});

// API: 성적 배치표 데이터 조회
const fetchPlacementTable = async (append = false) => {
  // 이미 로딩 중이거나 추가 로드인데 더 이상 데이터가 없으면 리턴
  if (placementPagination.value.loading) return;
  if (append && !placementPagination.value.hasMore) return;

  try {
    placementPagination.value.loading = true;

    // 새로 불러올 때는 offset 초기화
    if (!append) {
      placementPagination.value.offset = 0;
      placementPagination.value.hasMore = true;
    }

    const params = {
      viewOption: selectedViewOption.value,
      admissionCategory: admissionType.value, // early 또는 regular
      offset: placementPagination.value.offset,
      limit: placementPagination.value.limit,
    };
    if (selectedRegions.value.length > 0) {
      params.regions = selectedRegions.value.join(",");
    }
    // 내 선택 대학 보기가 아닐 때만 전형 필터 적용
    // (내 선택 대학은 각 대학별로 다른 전형이 있을 수 있으므로 프론트에서 필터링)
    if (selectedAdmissionType.value && selectedViewOption.value !== "mySelection") {
      params.admissionTypes = selectedAdmissionType.value;
    }
    // 정시일 때 가나다군 필터 추가
    if (admissionType.value === "regular" && selectedAdmissionGroup.value) {
      params.admissionGroup = selectedAdmissionGroup.value;
    }
    // 정시일 때 생기부/실기 필터 추가
    if (admissionType.value === "regular" && admissionSubType.value) {
      params.admissionSubType = admissionSubType.value;
    }

    // 내 선택 대학 보기: 선택한 대학 ID 목록 전달 (중복 제거)
    if (
      selectedViewOption.value === "mySelection" &&
      selectedUniversitiesList.value.length > 0
    ) {
      // 중복 대학명 제거 후 전달
      const uniqueUnis = [
        ...new Set(selectedUniversitiesList.value.map((u) => u.name)),
      ];
      params.targetUniversities = uniqueUnis.join(",");
    }

    const response = await api.get("/universities/placement-table", { params });
    if (response.data?.success) {
      let data = response.data.data;

      // 내 선택 대학 보기: 대학+전공+전형 조합으로 정확하게 필터링
      if (
        selectedViewOption.value === "mySelection" &&
        selectedUniversitiesList.value.length > 0
      ) {
        // 선택된 조합 Set 생성 (대학명|전공명|전형명)
        // selectedUniversitiesList: name=대학명, major=전공, admissionName=전형
        const selectedCombinations = new Set(
          selectedUniversitiesList.value.map(
            (u) => `${u.name}|${u.major}|${u.admissionName}`
          )
        );

        // 선택된 조합에 해당하는 것만 필터링
        // placementTableData: university=대학명, department=전공, admissionType=전형
        data = data.filter((item) => {
          const key = `${item.university}|${item.department}|${item.admissionType}`;
          return selectedCombinations.has(key);
        });
      }

      // append 모드면 기존 데이터에 추가, 아니면 교체
      if (append) {
        placementTableData.value = [...placementTableData.value, ...data];
      } else {
        placementTableData.value = data;
      }

      hasStudentGrade.value = response.data.hasStudentGrade || false;

      // 페이지네이션 상태 업데이트
      if (response.data.pagination) {
        placementPagination.value.hasMore = response.data.pagination.hasMore;
        placementPagination.value.offset += data.length;
      }
    }
  } catch (err) {
    console.error("성적 배치표 조회 실패:", err);
  } finally {
    placementPagination.value.loading = false;
  }
};

// 무한 스크롤 핸들러
const handlePlacementScroll = (event) => {
  const target = event.target;
  const scrollBottom = target.scrollHeight - target.scrollTop - target.clientHeight;

  // 스크롤이 바닥에서 100px 이내이고, 더 불러올 데이터가 있으면 추가 로드
  if (scrollBottom < 100 && placementPagination.value.hasMore && !placementPagination.value.loading) {
    fetchPlacementTable(true);
  }
};

// 보기 옵션 변경 시 배치표 다시 로드
watch(selectedViewOption, () => {
  fetchPlacementTable();
});

// 수시/정시 변경 시 배치표와 선택대학 다시 로드
watch(admissionType, () => {
  // 수시로 전환 시 가나다군 선택 초기화
  if (admissionType.value === "early") {
    selectedAdmissionGroup.value = null;
  }
  fetchTargetUniversities(); // 선택 대학도 필터링
  fetchPlacementTable();
});

// 생기부/실기 변경 시 선택대학 다시 로드
watch(admissionSubType, () => {
  fetchTargetUniversities();
  fetchPlacementTable();
});

// 가나다군 변경 시 배치표 다시 로드 (정시 전용)
watch(selectedAdmissionGroup, () => {
  fetchPlacementTable();
});

// 메서드
const handleUpload = () => {
  addTargetUniversity();
};

const handleEdit = () => {
  // 수정 모드 활성화 또는 편집 페이지로 이동
  console.log("수정하기");
};

const toggleFilter = (filterName) => {
  openFilter.value = openFilter.value === filterName ? null : filterName;
};

const selectRegion = (region) => {
  if (!selectedRegions.value.includes(region)) {
    selectedRegions.value.push(region);
  }
};

const removeRegion = (region) => {
  selectedRegions.value = selectedRegions.value.filter((r) => r !== region);
};

// 수도권 여부 확인 (서울, 경기, 인천)
const isCapitalRegion = (region) => {
  const capitalRegions = ["서울", "경기", "인천"];
  return capitalRegions.includes(region);
};

// 전형유형 선택 시 자동으로 목표대학 추가
const selectAdmissionType = async (type) => {
  selectedAdmissionType.value = type;
  // 대학, 전공, 전형유형이 모두 선택되면 자동으로 추가
  if (selectedUniversity.value && selectedMajor.value && type) {
    await addTargetUniversity();
  }
};

// API: 목표대학 추가
const addTargetUniversity = async () => {
  if (
    !selectedUniversity.value ||
    !selectedMajor.value ||
    !selectedAdmissionType.value
  ) {
    alert("대학, 전공, 전형유형을 모두 선택해주세요.");
    return;
  }

  try {
    const uni = universities.value.find(
      (u) => u.id === selectedUniversityId.value,
    );
    const response = await api.post("/target-universities", {
      universityCode: uni?.code,
      universityName: selectedUniversity.value,
      department: selectedMajor.value,
      admissionType: selectedAdmissionType.value,
      admissionCategory: admissionType.value, // 수시(early) or 정시(regular)
    });
    if (response.data?.success) {
      await fetchTargetUniversities();
      // 배치표도 갱신
      await fetchPlacementTable();
      // 성공 알림 표시 (파란색 칩이 보이는 상태에서)
      alert("선택 대학에 추가되었습니다.");
      // 전형유형만 초기화 (대학/전공은 유지하여 다른 전형 추가 가능)
      selectedAdmissionType.value = null;
    }
  } catch (err) {
    console.error("목표대학 추가 실패:", err);
    const errorMessage =
      err.response?.data?.error?.message ||
      err.response?.data?.message ||
      "목표대학 추가에 실패했습니다.";
    alert(errorMessage);
  }
};

// API: 목표대학 삭제
const deleteUniversity = async (index) => {
  const university = selectedUniversitiesList.value[index];
  if (!university?.id) {
    selectedUniversitiesList.value.splice(index, 1);
    return;
  }

  try {
    await api.delete(`/target-universities/${university.id}`);
    await fetchTargetUniversities();
    // 배치표도 갱신
    await fetchPlacementTable();
  } catch (err) {
    console.error("목표대학 삭제 실패:", err);
    alert("삭제에 실패했습니다.");
  }
};

// 성적 배치표 섹션 토글
const togglePlacementSection = () => {
  isPlacementExpanded.value = !isPlacementExpanded.value;
};

// 합격단계 클래스
const getPassLevelClass = (passLevel) => {
  if (passLevel === "원활") return "pass-level-green";
  if (passLevel === "적정") return "pass-level-blue";
  if (passLevel === "가능") return "pass-level-yellow";
  if (passLevel === "불안") return "pass-level-orange";
  if (passLevel === "위험") return "pass-level-red";
  return "";
};

// 가나다군 클래스 (정시 전용)
const getGroupClass = (group) => {
  if (group === "가군") return "group-ga";
  if (group === "나군") return "group-na";
  if (group === "다군") return "group-da";
  return "";
};

// 배치표에서 선택한 대학들을 저장하고 대학서랍으로 이동
const handleGoToDrawer = async () => {
  // 배치표에서 체크된 대학들 추출
  const selectedFromPlacement = placementTableData.value.filter(
    (item) => item.selected,
  );

  if (selectedFromPlacement.length > 0) {
    // 정시 실기전형에서 생기부 필요한 대학 체크
    if (admissionType.value === "regular" && admissionSubType.value === "practical") {
      const requiresRecordList = selectedFromPlacement.filter(
        (item) => item.requiresRecord
      );
      if (requiresRecordList.length > 0) {
        // 생기부 필요한 대학이 있으면 모달 표시
        recordRequiredUniversities.value = requiresRecordList;
        showRecordRequiredModal.value = true;
        return; // 모달에서 처리 후 진행
      }
    }

    await saveSelectedUniversities(selectedFromPlacement);
  }

  // 대학서랍 페이지로 이동
  router.push("/ai/university-drawer");
};

// 선택한 대학들을 저장하는 공통 함수
const saveSelectedUniversities = async (universities) => {
  try {
    const universityData = universities.map((item) => ({
      universityName: item.university,
      department: item.department,
      admissionType: item.admissionType,
      requiresRecord: item.requiresRecord || false, // 생기부 필요 여부 저장
    }));

    const response = await api.post("/target-universities/bulk", {
      universities: universityData,
    });

    if (response.data?.success) {
      const { addedCount, skippedCount } = response.data.data;
      if (addedCount > 0) {
        alert(
          `${addedCount}개 대학이 대학서랍에 추가되었습니다.${skippedCount > 0 ? ` (${skippedCount}개는 이미 추가됨)` : ""}`,
        );
      } else if (skippedCount > 0) {
        alert("선택한 대학은 이미 대학서랍에 있습니다.");
      }
    }
  } catch (err) {
    console.error("대학 저장 실패:", err);
    alert(err.response?.data?.message || "대학 저장 중 오류가 발생했습니다.");
  }
};

// 모달: 나중에 등록 선택
const handleLaterRegister = async () => {
  showRecordRequiredModal.value = false;
  // 생기부 탭 필요 플래그 설정 (localStorage에 저장)
  localStorage.setItem('needsRecordTab', 'true');
  // 선택한 대학 저장 후 진행
  const selectedFromPlacement = placementTableData.value.filter(
    (item) => item.selected,
  );
  await saveSelectedUniversities(selectedFromPlacement);
  router.push(`/ai/university-drawer?type=${admissionType.value}&subType=${admissionSubType.value}`);
};

// 모달: 생기부 등록하기 선택
const handleGoToRecordRegister = async () => {
  showRecordRequiredModal.value = false;
  // 생기부 탭 필요 플래그 설정 (localStorage에 저장)
  localStorage.setItem('needsRecordTab', 'true');
  // 선택한 대학 먼저 저장
  const selectedFromPlacement = placementTableData.value.filter(
    (item) => item.selected,
  );
  await saveSelectedUniversities(selectedFromPlacement);
  // 생기부 등록 페이지로 이동
  router.push(`/ai/student-record-register?type=${admissionType.value}&subType=${admissionSubType.value}`);
};

// 생기부 등록 여부 확인
const checkRecordRegistration = async () => {
  try {
    const response = await api.get('/student-profile/records');
    const records = response.data?.data?.records || [];
    const activities = response.data?.data?.activities || [];
    return records.length > 0 || activities.length > 0;
  } catch (err) {
    console.error('생기부 등록 확인 실패:', err);
    return false;
  }
};

// viewOption 변경 핸들러
const handleViewOptionChange = async (option) => {
  // mySelection은 생기부 없어도 가능
  if (option === 'mySelection') {
    selectedViewOption.value = option;
    return;
  }

  // recommendation, expanded는 생기부 필요 (수시일 때만)
  if (admissionType.value === 'early') {
    const hasRecords = await checkRecordRegistration();
    if (!hasRecords) {
      showViewOptionRecordModal.value = true;
      return;
    }
  }

  selectedViewOption.value = option;
};

// viewOption 모달: 생기부 등록하기
const handleViewOptionGoToRecord = () => {
  showViewOptionRecordModal.value = false;
  router.push(`/ai/student-record-register?type=${admissionType.value}&subType=${admissionSubType.value}`);
};

// viewOption 모달: 닫기 (내 선택대학 보기로 유지)
const handleViewOptionClose = () => {
  showViewOptionRecordModal.value = false;
};
</script>

<style scoped>
.target-university-container {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

/* 섹션 래퍼 */
.section-wrapper {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 섹션 헤더 */
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #e8e8e8;
}

.section-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 24px;
  line-height: 1.3;
  letter-spacing: -0.96px;
  color: #0f0f0f;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 20px;
}

/* 배치표 보기 옵션 섹션 */
.view-options-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e8e8e8;
}

.view-options-section .section-title {
  font-size: 22px;
}

.view-options-section .checkbox-cards-container {
  display: flex;
  gap: 16px;
}

.view-options-section .checkbox-card {
  flex: 1;
  padding: 20px;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  background-color: #ffffff;
}

.view-options-section .checkbox-card:hover {
  border-color: #1144FF;
  box-shadow: 0 2px 8px rgba(17, 68, 255, 0.1);
}

.view-options-section .checkbox-card.active {
  border-color: #1144FF;
  background-color: #f5f8ff;
}

.view-options-section .card-checkbox-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.view-options-section .card-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  color: #1e1e1e;
}

.view-options-section .card-description-box {
  padding-left: 32px;
}

.view-options-section .card-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1.5;
  color: #666666;
  margin: 0;
}

/* 필터 드롭다운 영역 */
.filter-dropdown-area {
  border-top: 2px solid #b1b5be;
  display: flex;
  flex-direction: row;
  align-items: stretch;
}

/* 필터 컬럼 */
.filter-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #e8e8e8;
}

.filter-column:last-child {
  border-right: none;
}

/* 비활성화된 필터 컬럼 */
.filter-column.filter-disabled {
  opacity: 0.5;
  pointer-events: none;
  background-color: #f5f5f5;
}

.filter-column.filter-disabled .filter-header-item {
  cursor: not-allowed;
  background-color: #e8e8e8;
}

.filter-column.filter-disabled .filter-label {
  color: #999999;
}

.filter-column.filter-disabled .filter-content-item {
  background-color: #f5f5f5;
}

.filter-column.filter-disabled .filter-list-item {
  cursor: not-allowed;
  color: #999999;
}

.filter-column.filter-disabled .filter-list-item:hover {
  background-color: transparent;
}

.filter-column.filter-disabled .search-input {
  background-color: #e8e8e8;
  cursor: not-allowed;
}

.filter-header-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background-color: #f9f9f9;
  border-bottom: 1px solid #e8e8e8;
  height: 60px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.filter-header-item:hover {
  background-color: #f0f0f0;
}

.filter-header-content {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter-label {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
}

.selected-badge {
  padding: 5px 14px;
  background-color: #e3e9ff;
  border-radius: 26px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 13px;
  line-height: 1;
  letter-spacing: -0.52px;
  color: #1144ff;
}

.toggle-icon {
  width: 20px;
  height: 20px;
}

/* 필터 내용 */
.filter-content-item {
  flex: 0 0 436px;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  border-bottom: 1px solid #e8e8e8;
  overflow: hidden;
}

/* 선택된 필터 칩 */
.selected-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 16px 20px;
  background-color: #f9f9f9;
  border-bottom: 1px solid #e8e8e8;
}

.selected-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px 6px 16px;
  background-color: #1144ff;
  border-radius: 50px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 14px;
  line-height: 1;
  letter-spacing: -0.56px;
  color: #ffffff;
}

.selected-chip.red {
  background-color: #ff6b6b;
}

.remove-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  background: transparent;
  border: none;
  cursor: pointer;
}

.close-icon {
  width: 24px;
  height: 24px;
}

/* 검색창 */
.search-wrapper {
  position: relative;
  padding: 10px 20px;
  background-color: #f9f9f9;
  border-bottom: 1px solid #e8e8e8;
}

.search-input {
  width: 100%;
  padding: 13.5px 48px 13.5px 20px;
  background-color: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1;
  letter-spacing: -0.64px;
  color: #0f0f0f;
}

.search-input::placeholder {
  color: #c2c2c2;
}

.search-input:focus {
  outline: none;
  border-color: #1144ff;
}

.search-icon {
  position: absolute;
  right: 36px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
}

/* 필터 리스트 */
.filter-list {
  flex: 1;
  overflow-y: auto;
}

.filter-list-item {
  padding: 16px 20px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  border-bottom: 1px solid #e8e8e8;
  cursor: pointer;
  transition: background-color 0.2s;
}

.filter-list-item:hover {
  background-color: #f9f9f9;
}

.filter-list-item.selected {
  background-color: #e3e9ff;
  color: #1144ff;
}

/* 개별 대학 비활성화 (추천 범위 밖) */
.filter-list-item.item-disabled {
  opacity: 0.5;
  color: #999999;
  cursor: not-allowed;
  background-color: #f5f5f5;
}

.filter-list-item.item-disabled:hover {
  background-color: #f5f5f5;
}

/* 필터 안내 메시지 */
.filter-placeholder {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.filter-placeholder p {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  color: #8a8a8a;
  margin: 0;
}

/* Custom Scrollbar Styling */
.filter-list::-webkit-scrollbar {
  width: 5px;
}

.filter-list::-webkit-scrollbar-track {
  background: transparent;
}

.filter-list::-webkit-scrollbar-thumb {
  background-color: #e0e0e0;
  border-radius: 2.5px;
}

.filter-list::-webkit-scrollbar-thumb:hover {
  background-color: #c2c2c2;
}

/* 선택 대학 섹션 */
.selected-universities-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-header-simple {
  height: 50px;
  padding: 10px 0;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
}

/* 선택 대학 테이블 */
.selected-universities-table {
  border-top: 2px solid #b1b5be;
  max-width: 100%;
  overflow-x: auto;
}

/* 빈 테이블 상태 */
.empty-table-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  background-color: #f9f9f9;
  border-bottom: 1px solid #e8e8e8;
}

.empty-table-state p {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  color: #585858;
  margin: 0;
}

.empty-table-state .empty-table-hint {
  font-size: 14px;
  color: #8a8a8a;
  margin-top: 8px;
}

.table-header {
  display: flex;
  min-width: 800px;
  height: 60px;
  background-color: #f7f7f7;
  border-bottom: 1px solid #e8e8e8;
}

.table-header-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 20px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  border-right: 1px solid #e8e8e8;
}

.table-header-cell:last-child {
  border-right: none;
}

.table-row {
  display: flex;
  min-width: 800px;
  border-bottom: 1px solid #e8e8e8;
  align-items: stretch;
}


.table-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 10px;
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #585858;
  border-right: 1px solid #e8e8e8;
}

.table-cell:last-child {
  border-right: none;
}

.delete-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  border: 1px solid #c2c2c2;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.2s;
}

.delete-btn:hover {
  background-color: #f5f5f5;
}

.delete-icon {
  width: 28px;
  height: 28px;
  filter: invert(53%) sepia(52%) saturate(3628%) hue-rotate(333deg)
    brightness(101%) contrast(101%);
}

/* ===== 성적 배치표 한눈에 보기 섹션 ===== */
.placement-overview-section {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.section-header-with-toggle {
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30px 24px;
  border-radius: 20px;
  background: #f9f9f9;
}

.section-header-with-toggle .section-title {
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
}

.toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: transparent;
  border: none;
  transition: transform 0.3s;
}

.toggle-icon-img {
  width: 32px;
  height: 32px;
  transition: transform 0.3s;
}

.toggle-icon-img.rotated {
  transform: rotate(180deg);
}

/* 체크박스 카드 */
.checkbox-cards-container {
  display: flex;
  gap: 10px;
}

.checkbox-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.card-checkbox-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.card-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #585858;
}

.card-description-box {
  width: 100%;
  padding: 10px;
  background-color: #f7f8fb;
  border: 1px solid #e1e3e9;
  border-radius: 4px;
}

.card-description {
  font-family: "Pretendard", sans-serif;
  font-weight: 300;
  font-size: 15px;
  line-height: 1.5;
  letter-spacing: -0.6px;
  color: #585858;
  margin: 0;
}

/* 지원 관련 정보 섹션 */
.admission-related-info-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 40px;
}

/* 그래프 이미지 영역 */
.chart-image-container {
  display: flex;
  justify-content: center;
  padding: 20px 0;
}

.chart-image-placeholder {
  width: 100%;
  max-width: 600px;
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f9f9f9;
  border: 2px dashed #e0e0e0;
  border-radius: 12px;
}

.chart-image-placeholder p {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  color: #c2c2c2;
  margin: 0;
}

.chart-image-placeholder img {
  max-width: 100%;
  height: auto;
}

/* 범례 이미지 영역 */
.legend-image-container {
  display: flex;
  justify-content: center;
  padding: 10px 0;
}

.legend-image-placeholder {
  width: 100%;
  max-width: 400px;
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f9f9f9;
  border: 2px dashed #e0e0e0;
  border-radius: 12px;
}

.legend-image-placeholder p {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 16px;
  color: #c2c2c2;
  margin: 0;
}

.legend-image-placeholder img {
  max-width: 100%;
  height: auto;
}

/* 설명 문구 */
.info-description-text {
  padding: 20px;
  background-color: #f7f9ff;
  border-radius: 8px;
  text-align: center;
}

.info-description-text p {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 1.6;
  letter-spacing: -0.56px;
  color: #585858;
  margin: 0;
}

/* ========================================
   대학 성적 배치표 섹션 제목
======================================== */
.grade-section-title-wrapper {
  padding-bottom: 30px;
  border-bottom: 2px solid #f2f2f7;
  margin-top: 20px;
}

.grade-section-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  margin: 0;
}

/* ========================================
   그래프 + 레이블 영역
======================================== */
.chart-and-legend-wrapper {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 40px;
  margin-top: 20px;
}

.chart-graph-area {
  flex-shrink: 0;
  width: 856px;
  height: 200px;
}

.chart-graph-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* 레이블 박스 */
.legend-box {
  width: 226px;
  padding: 24px;
  background-color: #f8f8f8;
  border: 1px solid #e0e0e0;
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.legend-color-box {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  flex-shrink: 0;
}

.legend-color-box.color-green {
  background-color: #59e698;
}

.legend-color-box.color-blue {
  background-color: #25b5e2;
}

.legend-color-box.color-yellow {
  background-color: #ffc72d;
}

.legend-color-box.color-orange {
  background-color: #ff7c45;
}

.legend-color-box.color-red {
  background-color: #ff2d31;
}

.legend-name {
  font-family: "Pretendard", sans-serif;
  font-weight: 700;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -1.44px;
  color: #0f0f0f;
  width: 50px;
}

.legend-percent {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.2;
  letter-spacing: -1.44px;
  color: #0f0f0f;
}

/* ========================================
   안내 문구 박스
======================================== */
.info-notice-box {
  margin-top: 10px;
  padding: 24px;
  background-color: #f7f8fb;
  border: 1px solid #e1e3e9;
  border-radius: 4px;
  text-align: center;
}

.info-notice-title {
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 20px;
  line-height: 1.5;
  letter-spacing: -0.8px;
  color: #345ef8;
  margin: 0 0 10px 0;
}

.info-notice-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.5;
  letter-spacing: -0.8px;
  color: #0f0f0f;
  margin: 0;
}

.info-notice-text strong {
  font-weight: 600;
}

.highlight-blue-text {
  font-weight: 600;
  color: #345ef8;
}

/* ========================================
   성적 미입력 안내 박스
======================================== */
.grade-notice-box {
  margin-top: 20px;
  padding: 24px;
  background-color: #fff8e6;
  border: 1px solid #ffd666;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.grade-notice-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 400;
  font-size: 16px;
  line-height: 1.6;
  text-align: center;
  color: #585858;
  margin: 0;
}

.grade-notice-text strong {
  font-weight: 600;
  color: #d97706;
}

.grade-upload-btn {
  padding: 12px 24px;
  background-color: #1144ff;
  border: none;
  border-radius: 8px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  color: #ffffff;
  cursor: pointer;
  transition: background-color 0.2s;
}

.grade-upload-btn:hover {
  background-color: #0033dd;
}

/* ========================================
   배치표 테이블 (16개 컬럼)
======================================== */
.placement-table-wrapper {
  border-top: 2px solid #b1b5be;
  max-height: 650px;
  overflow: auto;
}

.placement-table {
  width: 100%;
  border-collapse: collapse;
  font-family: "Pretendard", sans-serif;
  table-layout: fixed;
}

.placement-table thead {
  position: sticky;
  top: 0;
  z-index: 10;
}

.placement-table thead tr {
  background-color: #f7f7f7;
}

.placement-table th {
  padding: 16px 0px;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #0f0f0f;
  text-align: center;
  border-right: 1px solid #e8e8e8;
  border-bottom: 1px solid #e8e8e8;
  vertical-align: middle;
}

.placement-table th:last-child {
  border-right: none;
}

.placement-table th .th-sub {
  font-weight: 300;
  font-size: 14px;
  line-height: 1.5;
}

/* 컬럼 너비 - 수시 */
.th-select {
  width: 60px;
}
.th-university {
  width: 110px;
}
.th-department {
  width: 140px;
}
.th-admission-type {
  width: 98px;
}
.th-prev-recruit {
  width: 98px;
}
.th-recruit {
  width: 98px;
}
.th-prev-ratio {
  width: 98px;
}
.th-element-ratio {
  width: 225px;
}
.th-eval-item {
  width: 110px;
}
.th-prev-pass {
  width: 98px;
}
.th-my-grade {
  width: 98px;
}
.th-diff {
  width: 98px;
}
.th-pass-level {
  width: 98px;
}
.th-skill {
  width: 98px;
}
.th-min-score {
  width: 98px;
}
.th-note {
  width: 98px;
}

/* 컬럼 너비 - 정시 (스크롤 없이 화면에 맞춤) */
.placement-table-regular .th-select {
  width: 45px;
}
.th-group {
  width: 45px;
}
.placement-table-regular .th-university {
  width: 80px;
}
.placement-table-regular .th-department {
  width: 90px;
}
.th-admission-name {
  width: 70px;
}
.placement-table-regular .th-admission-type {
  width: 65px;
}
.placement-table-regular .th-prev-recruit {
  width: 55px;
}
.placement-table-regular .th-recruit {
  width: 55px;
}
.placement-table-regular .th-prev-ratio {
  width: 55px;
}
.placement-table-regular .th-element-ratio {
  width: 120px;
}
.th-actual-ratio {
  width: 50px;
}
.th-practical-subject {
  width: 70px;
}
.th-prev-pass-score {
  width: 70px;
}
.th-percentile {
  width: 60px;
}
.th-english-grade {
  width: 50px;
}
.th-pass-score {
  width: 65px;
}
.th-my-score {
  width: 55px;
}
.th-score-diff {
  width: 55px;
}
.placement-table-regular .th-pass-level {
  width: 50px;
}
.th-non-practical {
  width: 50px;
}

/* 가나다군 배경색 */
.td-group {
  font-weight: 600;
}
.group-ga {
  background-color: #FFF9E6;
  color: #B58F00;
}
.group-na {
  background-color: #E8F5E9;
  color: #2E7D32;
}
.group-da {
  background-color: #E3F2FD;
  color: #1565C0;
}

.placement-table tbody tr {
  border-bottom: 1px solid #e8e8e8;
}

.placement-table td {
  padding: 20px 0px;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.3;
  letter-spacing: -0.64px;
  color: #585858;
  text-align: center;
  border-right: 1px solid #e8e8e8;
  vertical-align: middle;
}

.placement-table td:last-child {
  border-right: none;
}

/* 체크박스 컬럼 */
.td-select {
  text-align: center;
  vertical-align: middle;
}

.td-select .checkbox {
  display: flex;
  justify-content: center;
}

/* 대학명, 학과 컬럼 노란 배경 */
.td-university,
.td-department {
  background-color: #fffbed;
}

/* 합격단계 컬럼 */
.td-pass-level {
  font-weight: 500;
}

.td-pass-level.pass-level-green {
  background-color: #e8faf0;
  color: #59e698;
}

.td-pass-level.pass-level-blue {
  background-color: #e6f6fb;
  color: #25b5e2;
}

.td-pass-level.pass-level-yellow {
  background-color: #fffae6;
  color: #ffc72d;
}

.td-pass-level.pass-level-orange {
  background-color: #fff8f4;
  color: #ff7c45;
}

.td-pass-level.pass-level-red {
  background-color: #fff4f4;
  color: #ff2d31;
}

/* 로딩 표시 */
.loading-row .td-loading {
  padding: 20px;
  text-align: center;
  color: #8a8a8a;
  font-size: 14px;
  background-color: #f9f9f9;
}

/* ========================================
   나의 대학서랍 가기 버튼
======================================== */

.go-drawer-btn {
  width: 100%;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #1144ff;
  border: none;
  border-radius: 8px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1;
  letter-spacing: -0.72px;
  color: #ffffff;
  cursor: pointer;
  transition: background-color 0.2s;
}

.go-drawer-btn:hover {
  background-color: #0033dd;
}

/* ========================================
   이전/다음 버튼
======================================== */
.nav-btn-wrapper {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
}

/* ========================================
   모바일 반응형
======================================== */
@media (max-width: 768px) {
  /* Section Header */
  .section-header {
    border-bottom: 1px solid #e8e8e8;
    padding: 10px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .section-title {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 24px;
    line-height: 1.3;
    letter-spacing: -0.96px;
    color: #0f0f0f;
    margin: 0;
  }

  .header-actions {
    display: none;
  }

  /* 업로드하기 버튼 */
  .header-actions :deep(button:first-child) {
    background-color: #1144ff;
    padding: 10px 12px 10px 10px !important;
    gap: 7px;
    border-radius: 8px;
  }

  .header-actions :deep(button:first-child) .btn__text {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px !important;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #ffffff;
  }

  /* 수정하기 버튼 */
  .header-actions :deep(button:last-child) {
    background-color: #ffffff;
    border: 1px solid #c2c2c2;
    padding: 10px 12px 10px 10px !important;
    gap: 7px;
    border-radius: 8px;
  }

  .header-actions :deep(button:last-child) .btn__text {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 16px !important;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #1e1e1e;
  }

  /* Filter Dropdown Area */
  .filter-dropdown-area {
    border-top: 2px solid #b1b5be;
    display: flex;
    flex-direction: column;
  }

  /* Filter Column - 세로로 쌓이게 */
  .filter-column {
    width: 100%;
    border-right: none;
    border-bottom: none;
  }

  .filter-header-item {
    background-color: #f9f9f9;
    border-bottom: 1px solid #e8e8e8;
    padding: 16px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    height: auto;
  }

  .filter-header-content {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  .filter-label {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    text-align: center;
  }

  .selected-badge {
    background-color: #e3e9ff;
    padding: 5px 14px;
    border-radius: 26px;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 13px;
    line-height: 1;
    letter-spacing: -0.52px;
    color: #1144ff;
  }

  .toggle-icon {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
  }

  /* Filter Content */
  .filter-content-item {
    background-color: #ffffff;
    border-bottom: 1px solid #e8e8e8;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: auto;
    min-height: 0;
  }

  /* Selected Filters (Chips) */
  .selected-filters {
    background-color: #f9f9f9;
    padding: 16px 20px;
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    border-bottom: 1px solid #e8e8e8;
  }

  .selected-chip {
    background-color: #1144ff;
    border-radius: 50px;
    padding: 6px 12px 6px 16px;
    display: flex;
    gap: 4px;
    align-items: center;
    justify-content: center;
  }

  .selected-chip span {
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 14px;
    line-height: 1;
    letter-spacing: -0.56px;
    color: #ffffff;
  }

  .remove-btn {
    background: none;
    border: none;
    padding: 0;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
  }

  .close-icon {
    width: 24px;
    height: 24px;
  }

  /* Search Wrapper */
  .search-wrapper {
    background-color: #f9f9f9;
    padding: 10px 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-bottom: 1px solid #e8e8e8;
  }

  .search-input {
    background-color: #ffffff;
    border: 1px solid #e0e0e0;
    border-radius: 6px;
    box-shadow: 0px 2px 2px 0px rgba(134, 134, 150, 0.1);
    padding: 16px 20px;
    height: 48px;
    width: 100%;
    font-family: "Pretendard", sans-serif;
    font-weight: 500;
    font-size: 16px;
    line-height: 1;
    letter-spacing: -0.64px;
    color: #0f0f0f;
    outline: none;
  }

  .search-input::placeholder {
    color: #c2c2c2;
  }

  .search-icon {
    position: absolute;
    right: 40px;
    width: 20px;
    height: 20px;
    flex-shrink: 0;
    pointer-events: none;
  }

  .checkbox-cards-container {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  /* Filter List */
  .filter-list {
    display: flex;
    flex-direction: column;
    background-color: #ffffff;
  }

  .filter-list-item {
    padding: 16px 20px;
    border-bottom: 1px solid #e8e8e8;
    font-family: "Pretendard", sans-serif;
    font-weight: 600;
    font-size: 18px;
    line-height: 1;
    letter-spacing: -0.72px;
    color: #0f0f0f;
    text-align: center;
    cursor: pointer;
    background-color: #ffffff;
    transition: background-color 0.2s;
  }

  .filter-list-item:hover {
    background-color: #f9f9f9;
  }

  .filter-list-item.selected {
    background-color: #f9f9f9;
  }

  .filter-list-item:last-child {
    border-bottom: none;
  }

  /* 그래프 숨기기 */
  .chart-and-legend-wrapper {
    display: none;
  }
}

/* 생기부 필요 안내 모달 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: #ffffff;
  border-radius: 16px;
  padding: 40px;
  max-width: 480px;
  width: 90%;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.modal-body {
  margin-bottom: 32px;
}

.modal-text {
  font-family: "Pretendard", sans-serif;
  font-weight: 500;
  font-size: 18px;
  line-height: 1.6;
  color: #1e1e1e;
  text-align: center;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.modal-btn {
  padding: 14px 28px;
  border-radius: 8px;
  font-family: "Pretendard", sans-serif;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.modal-btn-secondary {
  background-color: #ffffff;
  color: #585858;
  border: 1px solid #c2c2c2;
}

.modal-btn-secondary:hover {
  background-color: #f5f5f5;
}

.modal-btn-primary {
  background-color: #1144ff;
  color: #ffffff;
  border: none;
}

.modal-btn-primary:hover {
  background-color: #0033dd;
}
</style>
