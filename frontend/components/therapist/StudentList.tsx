'use client';

interface Student {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

interface StudentListProps {
  students: Student[];
  selectedStudent: number | null;
  onSelectStudent: (id: number) => void;
}

export default function StudentList({
  students,
  selectedStudent,
  onSelectStudent,
}: StudentListProps) {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-4">
        <h2 className="text-xl font-bold text-white">Students</h2>
      </div>
      <div className="divide-y max-h-96 overflow-y-auto">
        {students.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            No students found
          </div>
        ) : (
          students.map((student) => (
            <button
              key={student.id}
              onClick={() => onSelectStudent(student.id)}
              className={`w-full text-left p-4 hover:bg-gray-50 transition ${
                selectedStudent === student.id
                  ? 'bg-purple-50 border-l-4 border-purple-600'
                  : ''
              }`}
            >
              <div className="font-medium text-gray-900">{student.name}</div>
              <div className="text-sm text-gray-500 truncate">{student.email}</div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
