import { useGrade } from '../../hooks/useGrade';
import { getAvailableGrades } from '../../data/subjects';
import { formatGrade } from '../../utils/format';
import { progressStore } from '../../data/progress/browserStore';

interface GradeSelectorProps {
  value?: number;
  onChange?: (grade: number) => void;
}

export default function GradeSelector({ value, onChange }: GradeSelectorProps) {
  const gradeFromHook = useGrade();
  const grade = value ?? gradeFromHook;
  const availableGrades = getAvailableGrades();

  const handleChange = (newGrade: number) => {
    if (onChange) {
      onChange(newGrade);
    } else {
      progressStore.setGrade(newGrade);
    }
  };

  return (
    <select
      className="grade-selector"
      value={grade}
      onChange={(e) => handleChange(Number(e.target.value))}
      aria-label="Выбрать класс"
    >
      {availableGrades.map((g) => (
        <option key={g} value={g}>
          {formatGrade(g)}
        </option>
      ))}
    </select>
  );
}
