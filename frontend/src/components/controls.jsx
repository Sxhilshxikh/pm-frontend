import Icon from './Icon.jsx';

const hues = {
  Active: 'green',
  'On track': 'green',
  Done: 'green',
  Complete: 'green',
  Approved: 'green',
  Closed: 'blue',
  'In progress': 'blue',
  'In review': 'purple',
  Submitted: 'purple',
  'Pending approval': 'amber',
  'At risk': 'amber',
  Blocked: 'red',
  'Off track': 'red',
  Returned: 'red',
  High: 'amber',
  Invoiced: 'green',
  'Ready to invoice': 'blue',
  Incurred: 'green',
  Allocated: 'blue',
};

export function Chip({ value }) {
  return (
    <span className={'chip ' + (hues[value] || 'neutral')}>
      <i />
      {value}
    </span>
  );
}
export function Button({
  children,
  icon,
  onClick,
  kind = 'secondary',
  type = 'button',
  disabled = false,
}) {
  return (
    <button type={type} className={'button ' + kind} onClick={onClick} disabled={disabled}>
      {icon && <Icon name={icon} size={17} />} {children}
    </button>
  );
}
export function Picker({ label, value, onChange, options, empty }) {
  return (
    <label className="picker">
      <span className="sr-only">{label}</span>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{empty}</option>
        {options.map((option) =>
          typeof option === 'string' ? (
            <option key={option}>{option}</option>
          ) : (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ),
        )}
      </select>
    </label>
  );
}
