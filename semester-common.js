function getGrade(mark){

    if(mark >= 90) return "A+";
    if(mark >= 75) return "A";
    if(mark >= 60) return "B";
    if(mark >= 40) return "C";

    return "F";
}

function saveSemesterStudent(subjects,totalSubjects){

    window.saveStudent = function(){

        let usn = localStorage.getItem("tempUSN");
        let name = localStorage.getItem("tempName");
        let semester = localStorage.getItem("tempSemester");

        let marks = [];
        let total = 0;
        let hasFailedSubject = false;

        for(let i=1;i<=totalSubjects;i++){

            let mark = Number(document.getElementById(`m${i}`).value);

            if(mark < 40){
                hasFailedSubject = true;
            }

            total += mark;

            marks.push({
                subject: subjects[i-1],
                mark,
                grade: getGrade(mark)
            });
        }

        let percentage =
            (total / (totalSubjects * 100)) * 100;

        let status = hasFailedSubject ? "Fail" : "Pass";

        let grade = hasFailedSubject
            ? "F"
            : getGrade(percentage);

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

        let students = JSON.parse(localStorage.getItem("students")) || [];

        students.push(student);

        localStorage.setItem(
            "students",
            JSON.stringify(students)
        );

        window.location.href = "index.html";
    }
}