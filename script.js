const courseDatabase = [];
let activeFilteredList = [];

// Course data model
class CourseModel {
    constructor(courseData) {
        this.courseId = courseData.id;
        this.courseName = courseData.title;
        this.dept = courseData.department;
        this.courseLevel = courseData.level;
        this.creditHours = courseData.credits;
        this.professor = courseData.instructor || "N/A";
        this.courseDescription = courseData.description;
        this.term = courseData.semester;
    }

    renderDetails() {
        return `
            <h2>${this.courseId}</h2>
            <p><strong>Title:</strong> ${this.courseName}</p>
            <p><strong>Department:</strong> ${this.dept}</p>
            <p><strong>Level:</strong> ${this.courseLevel}</p>
            <p><strong>Credits:</strong> ${this.creditHours}</p>
            <p><strong>Instructor:</strong> ${this.professor}</p>
            <p><strong>Semester:</strong> ${this.term}</p>
            <p>${this.courseDescription}</p>
        `;
    }
}

// Initialize file upload handler
function setupFileUploadListener() {
    const fileInputElement = document.getElementById("fileInput");
    const errorDisplay = document.getElementById("errorMsg");
    
    fileInputElement.addEventListener("change", handleFileUpload);
    
    function handleFileUpload(evt) {
        const selectedFile = evt.target.files[0];
        errorDisplay.textContent = "";

        if (!validateFile(selectedFile, errorDisplay)) return;

        const fileReader = new FileReader();
        fileReader.addEventListener("load", processFileContent);
        
        function processFileContent(readEvent) {
            try {
                const parsedData = JSON.parse(readEvent.target.result);
                if (!Array.isArray(parsedData)) throw new Error("Invalid data");
                
                courseDatabase.length = 0;
                courseDatabase.push(...parsedData.map(item => new CourseModel(item)));
                activeFilteredList = [...courseDatabase];
                
                initializeFilterDropdowns();
                refreshCourseList();
            } catch (err) {
                errorDisplay.textContent = "Failed to parse JSON file.";
            }
        }
        
        fileReader.readAsText(selectedFile);
    }
}

function validateFile(file, errorElement) {
    if (!file) {
        errorElement.textContent = "No file selected.";
        return false;
    }
    if (!file.name.endsWith(".json")) {
        errorElement.textContent = "Invalid JSON file format.";
        return false;
    }
    return true;
}

setupFileUploadListener();

// Build filter dropdown menus
function initializeFilterDropdowns() {
    createSelectDropdown("filterDept", "dept");
    createSelectDropdown("filterLevel", "courseLevel");
    createSelectDropdown("filterCredits", "creditHours");
    createSelectDropdown("filterInstructor", "professor");
}

// Create a select dropdown for a given property
function createSelectDropdown(elementId, propertyName) {
    const selectElement = document.getElementById(elementId);
    const headerOption = document.createElement("option");
    headerOption.value = "All";
    headerOption.textContent = "All";
    selectElement.innerHTML = "";
    selectElement.appendChild(headerOption);

    const uniqueValues = new Set(courseDatabase.map(course => course[propertyName]));
    
    uniqueValues.forEach(val => {
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = val;
        selectElement.appendChild(opt);
    });

    selectElement.addEventListener("change", executeFiltersAndSort);
}

// Execute filter and sort operations
function executeFiltersAndSort() {
    const selectedDept = document.getElementById("filterDept").value;
    const selectedLevel = document.getElementById("filterLevel").value;
    const selectedCredits = document.getElementById("filterCredits").value;
    const selectedInstructor = document.getElementById("filterInstructor").value;
    const sortingOption = document.getElementById("sortBy").value;

    activeFilteredList = courseDatabase.filter(course => {
        const deptMatch = selectedDept === "All" || course.dept === selectedDept;
        const levelMatch = selectedLevel === "All" || course.courseLevel == selectedLevel;
        const creditsMatch = selectedCredits === "All" || course.creditHours == selectedCredits;
        const instructorMatch = selectedInstructor === "All" || course.professor === selectedInstructor;
        
        return deptMatch && levelMatch && creditsMatch && instructorMatch;
    });

    executeSortingAlgorithm(sortingOption);
    refreshCourseList();
}

// Attach sort dropdown listener
document.getElementById("sortBy").addEventListener("change", executeFiltersAndSort);

function executeSortingAlgorithm(sortingType) {
    if (sortingType === "none") return;

    const sortComparators = {
        "id-asc": (x, y) => x.courseId.localeCompare(y.courseId),
        "id-desc": (x, y) => y.courseId.localeCompare(x.courseId),
        "title-asc": (x, y) => x.courseName.localeCompare(y.courseName),
        "title-desc": (x, y) => y.courseName.localeCompare(x.courseName),
        "sem-earliest": (x, y) => convertSemesterValue(x.term) - convertSemesterValue(y.term),
        "sem-latest": (x, y) => convertSemesterValue(y.term) - convertSemesterValue(x.term)
    };

    if (sortComparators[sortingType]) {
        activeFilteredList.sort(sortComparators[sortingType]);
    }
}

// Convert semester string to numeric value for sorting
function convertSemesterValue(semesterString) {
    const [seasonName, yearNumber] = semesterString.split(" ");
    const seasonMap = { Winter: 1, Spring: 2, Summer: 3, Fall: 4 };
    return parseInt(yearNumber) * 10 + (seasonMap[seasonName] || 0);
}

// Render course list in the DOM
function refreshCourseList() {
    const courseListContainer = document.getElementById("courseList");
    courseListContainer.innerHTML = "";

    activeFilteredList.forEach(courseItem => {
        const courseElement = document.createElement("div");
        courseElement.className = "courseItem";
        courseElement.textContent = courseItem.courseId;

        courseElement.addEventListener("click", () => {
            const detailsPanel = document.getElementById("courseDetails");
            detailsPanel.innerHTML = courseItem.renderDetails();
        });

        courseListContainer.appendChild(courseElement);
    });
}