const semesterSubjects = {

    1: [
        "Mathematics",
        "Electrical and Engineering",
        "Introduction to C Programming",
        "Physics",
        "Internet of Things"
    ],

    2: [
        "Mathematics",
        "Electronics and Engineering",
        "Introduction to C++",
        "Chemistry"
    ],

    3: [
        "Mathematics",
        "DLD",
        "Java",
        "Computer Organization",
        "Data Structures"
    ],

    4: [
        "Mathematics",
        "Design and Analysis of Algorithm",
        "Theory of Computation",
        "Database Management System",
        "AVR Microcontroller"
    ],

    5: [
        "Operating System",
        "Computer Network",
        "Cyber Security",
        "Software Engineering and Management",
        "Artificial Intelligence"
    ],

    6: [
        "Data Analytics",
        "Software Testing",
        "Decision Support System",
        "Computer Architecture",
        "Waste Management"
    ]
};
function loadSubjects(){

    let semester =
        document.getElementById("semester").value;

    let container =
        document.getElementById("subjectsContainer");

    container.innerHTML = "";

    let subjects =
        semesterSubjects[semester];

    subjects.forEach((subject,index)=>{

        container.innerHTML += `

            <input type="number"
                   id="m${index+1}"
                   placeholder="${subject} Marks">
        `;
    });
}
if(localStorage.getItem("isLoggedIn") !== "true"){
    window.location.href = "login.html";
}

let students = JSON.parse(localStorage.getItem("students")) || [];

let editIndex = -1;


function getSubjectGrade(mark){

    if(mark >= 90){
        return "A+";
    }
    else if(mark >= 75){
        return "A";
    }
    else if(mark >= 60){
        return "B";
    }
    else if(mark >= 40){
        return "C";
    }
    else{
        return "F";
    }
}

function addStudent(){

    let usn =
        document.getElementById("usn").value;

    let name =
        document.getElementById("name").value;

    let semester =
        document.getElementById("semester").value;

    let subjects =
        semesterSubjects[semester];

    let marks = [];

    let total = 0;

    let grade = "";

    let status = "Pass";

    let hasFailedSubject = false;

    subjects.forEach((subject,index)=>{

        let mark =
            Number(
                document.getElementById(`m${index+1}`).value
            );

        marks.push({

            subject,

            mark,

            grade: getSubjectGrade(mark)
        });

        if(mark < 40){

            hasFailedSubject = true;
        }

        total += mark;
    });

    let percentage =
        (total / (subjects.length * 100)) * 100;

    if(hasFailedSubject){

        grade = "F";

        status = "Fail";
    }
    else{

        if(percentage >= 90){
            grade = "A+";
        }
        else if(percentage >= 75){
            grade = "A";
        }
        else if(percentage >= 60){
            grade = "B";
        }
        else if(percentage >= 40){
            grade = "C";
        }
        else{
            grade = "F";

            status = "Fail";
        }
    }

    let student = {

        usn,

        name,

        semester,

        marks,

        total,

        percentage: percentage.toFixed(2),

        grade,

        status
    };

    if(editIndex === -1){

        students.push(student);
    }
    else{

        students[editIndex] = student;

        editIndex = -1;
    }

    localStorage.setItem(
        "students",
        JSON.stringify(students)
    );

    displayStudents();

    createChart();

    clearFields();
}

function displayStudents(filteredStudents = students){

    let table =
        document.getElementById("studentTable");

    table.innerHTML = "";

    filteredStudents.forEach((student)=>{

        let originalIndex =
            students.findIndex(s =>
                s.usn === student.usn
            );

        table.innerHTML += `

        <tr>

            <td>${student.usn}</td>

            <td>${student.name}</td>

            <td>${student.total}</td>

            <td>${student.percentage}%</td>

            <td>${student.grade}</td>

            <td class="${
                student.status === 'Pass'
                ? 'pass'
                : 'fail'
            }">

                ${student.status}

            </td>

            <td>

                <button class="edit-btn"
                        onclick="editStudent(${originalIndex})">

                        Edit
                </button>

                <button class="delete-btn"
                        onclick="deleteStudent(${originalIndex})">

                        Delete
                </button>

                <button onclick="downloadPDF(${originalIndex})">

                    PDF
                </button>

            </td>

        </tr>
        `;
    });
}

function deleteStudent(index){

    students.splice(index,1);

    localStorage.setItem("students", JSON.stringify(students));

    displayStudents();

    createChart();
}

function editStudent(index){

    let s = students[index];

    document.getElementById("usn").value = s.usn;

    document.getElementById("name").value = s.name;

    document.getElementById("semester").value =
        s.semester;

    loadSubjects();

    s.marks.forEach((item,index)=>{

        document.getElementById(`m${index+1}`).value =
            item.mark;
    });

    editIndex = index;
}

function searchStudent(){

    let searchValue =
        document.getElementById("search")
        .value
        .toLowerCase();

    let filtered =
        students.filter(student =>
            student.usn.toLowerCase().includes(searchValue)
        );

    displayStudents(filtered);
}

function clearFields(){

    document.querySelectorAll(
    "input[type='text'], input[type='number']"
)
    .forEach(input => input.value = "");
}

function toggleDarkMode(){

    document.body.classList.toggle("dark-mode");
}

function logout(){

    localStorage.removeItem("isLoggedIn");

    window.location.href = "login.html";
}

let chart;

function createChart(){

    const canvas =
        document.getElementById("gradeChart");

    if(!canvas){
        return;
    }

    let counts = {
        "A+": 0,
        "A": 0,
        "B": 0,
        "C": 0,
        "F": 0
    };

    students.forEach(student => {

        if(counts[student.grade] !== undefined){

            counts[student.grade]++;
        }
    });

    const ctx = canvas.getContext("2d");

    if(chart){
        chart.destroy();
    }

    chart = new Chart(ctx, {

        type: "pie",

        data: {

            labels: Object.keys(counts),

            datasets: [{

                label: "Student Grades",

                data: Object.values(counts),

                backgroundColor: [
                    "#22c55e",
                    "#3b82f6",
                    "#f59e0b",
                    "#ef4444",
                    "#6b7280"
                ],

                borderWidth: 1
            }]
        },

        options: {

            responsive: true,

            plugins: {

                legend: {

                    position: "bottom"
                }
            }
        }
    });
}

async function downloadPDF(index){

    const { jsPDF } = window.jspdf;

    let student = students[index];

    let doc = new jsPDF();

    // ===== HEADER =====

    doc.setFont("helvetica", "bold");

    doc.setFontSize(22);

    doc.text("ABC College of Engineering", 55, 20);

    doc.setFontSize(16);

    doc.text("Student Result Report", 70, 30);

    // ===== LINE =====

    doc.line(20, 35, 190, 35);

    // ===== STUDENT DETAILS =====

    doc.setFontSize(12);

    doc.setFont("helvetica", "normal");

    doc.text(`USN: ${student.usn}`, 20, 50);

    doc.text(`Student Name: ${student.name}`, 20, 60);

    doc.text(`Department: Computer Science Engineering`, 20, 70);

    doc.text(`Semester: ${student.semester}th Semester`, 20, 80);

    // ===== TABLE HEADER =====

    doc.setFillColor(30, 58, 138);

    doc.rect(20, 95, 170, 10, "F");

    doc.setTextColor(255,255,255);

    doc.text("Subject", 30, 102);

doc.text("Marks", 120, 102);

doc.text("Grade", 160, 102);

    // ===== SUBJECT ROWS =====

    doc.setTextColor(0,0,0);

    

    let y = 115;

    student.marks.forEach(item => {

    doc.rect(20, y - 7, 170, 10);

    doc.text(item.subject, 25, y);

    doc.text(String(item.mark), 125, y);

doc.text(String(item.grade || "-"), 165, y);
    y += 10;
});
    // ===== RESULT SECTION =====

    y += 15;

    doc.setFont("helvetica", "bold");

doc.text(
    `Total Marks: ${student.total}/${student.marks.length * 100}`,
    20,
    y
);
    y += 10;

    doc.text(`Percentage: ${student.percentage}%`, 20, y);

    y += 10;

    doc.text(`Grade: ${student.grade}`, 20, y);

    y += 10;

    doc.text(`Status: ${student.status}`, 20, y);

    // ===== REMARK =====

    y += 20;

    doc.setFont("helvetica", "normal");

    if(student.status === "Pass"){

        doc.text(
            "Remark: Successfully Passed the Examination.",
            20,
            y
        );
    }
    else{

        doc.text(
            "Remark: Needs Improvement.",
            20,
            y
        );
    }

    // ===== SIGNATURE =====

    y += 35;

    doc.line(20, y, 70, y);

    doc.line(130, y, 180, y);

    y += 7;

    doc.text("Class Teacher", 30, y);

    doc.text("Principal", 145, y);

    // ===== FOOTER =====

    doc.setFontSize(10);

    doc.text(
        "Generated by Smart Student Result Management System",
        45,
        285
    );

    // ===== SAVE =====

    doc.save(`${student.name}_Result_Report.pdf`);
}
window.onload = function(){

    displayStudents();

    createChart();
};