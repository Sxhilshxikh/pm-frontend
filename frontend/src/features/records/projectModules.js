export const teams = ['Amnikon', 'Geometry', 'Ravid IT'];
export const teamLabel = (team) => team === 'Ravid IT' ? 'Revit' : team;
export const types = ['Internal', 'Client'];
export const projectStates = ['Draft', 'Pending approval', 'Active', 'On hold', 'Closed'];
export const currencyCode = 'INR';
const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: currencyCode,
});
export const taskStates = ['To do', 'In progress', 'In review', 'Blocked', 'Done'];
const field = (key, label, kind = 'text', choices) => ({ key, label, kind, choices });
const status = (...choices) => field('status', 'Status', 'select', choices);
const date = (label) => field('date', label, 'date');
const project = field('projectId', 'Project', 'project');
const notes = field('notes', 'Notes', 'textarea');

export const modules = {
  projects: {
    name: 'Project initiation',
    short: 'Projects',
    icon: 'folder',
    record: 'project',
    action: 'New project',
    description: 'Capture requests, confirm ownership and scope, and manage the project portfolio.',
    columns: ['name', 'type', 'team', 'owner', 'status', 'startDate', 'estimatedEndDate'],
    fields: [
      field('name', 'Project name'),
      field('type', 'Project type', 'select', types),
      field('client', 'Client company', 'client'),
      field('team', 'Responsible team', 'select', teams),
      field('owner', 'Project lead', 'project-lead'),
      field('memberIds', 'Project members', 'project-members'),
      field('startDate', 'Start date', 'date'),
      field('estimatedEndDate', 'Estimated end date', 'date'),
      status(...projectStates.slice(0, -1)),
      field('health', 'Health', 'select', ['On track', 'At risk', 'Off track']),
      field('scope', 'Goal and agreed scope', 'textarea'),
    ],
  },
  milestones: {
    name: 'Plans & milestones',
    icon: 'calendar',
    record: 'milestone',
    action: 'New milestone',
    description: 'Set delivery dates and track important checkpoints across each project.',
    fields: [
      field('name', 'Milestone', 'select', [
        'Requirements finalized',
        'Development phase completed',
        'Testing phase completed',
        'User approval received',
        'Deployment completed',
      ]),
      project,
      field('owner', 'Owner'),
      field('startDate', 'Start date', 'date'),
      date('Due date'),
      status('Planned', 'In progress', 'At risk', 'Complete'),
      notes,
    ],
    columns: ['name', 'projectId', 'owner', 'startDate', 'date', 'status'],
  },
  resources: {
    name: 'Resources & capacity',
    icon: 'users',
    record: 'allocation',
    action: 'Add allocation',
    description: 'Plan team assignments and compare allocated hours with available capacity.',
    fields: [
      project,
      field('name', 'Team member', 'allocation-member'),
      field('role', 'Work role', 'allocation-role'),
      date('Week starting'),
      field('planned', 'Allocated hours / week', 'number'),
      field('capacity', 'Available hours / week', 'number'),
      notes,
    ],
    columns: ['projectId', 'projectLead', 'name', 'role', 'date', 'planned', 'capacity'],
  },
  tasks: {
    name: 'Tasks & delivery',
    icon: 'list',
    record: 'task',
    action: 'New task',
    description: 'Assign work, track blockers, and record review decisions.',
    fields: [
      field('name', 'Task title'),
      project,
      field('owner', 'Assignee'),
      date('Due date'),
      status(...taskStates),
      field('priority', 'Priority', 'select', ['Normal', 'High', 'Low']),
      field('dependency', 'Depends on task', 'dependency'),
      field('notes', 'Notes or blocker reason', 'textarea'),
    ],
    columns: ['name', 'projectId', 'owner', 'date', 'priority', 'status'],
  },
  time: {
    name: 'Timesheets & service effort',
    icon: 'clock',
    record: 'time entry',
    action: 'Log time',
    description: 'Record project hours, identify billable effort, and approve time entries.',
    fields: [
      field('name', 'Work description'),
      project,
      field('owner', 'Team member'),
      date('Work date'),
      field('hours', 'Hours', 'number'),
      field('billable', 'Billable', 'select', ['No', 'Yes']),
      status('Draft', 'Submitted', 'Approved', 'Returned'),
      notes,
    ],
    columns: ['name', 'projectId', 'owner', 'date', 'hours', 'billable', 'status'],
  },
  costs: {
    name: 'Costs & equipment allocation',
    icon: 'equipment',
    record: 'cost item',
    action: 'Add cost item',
    description: 'Record project expenses and the cost of equipment allocated to delivery.',
    fields: [
      field('name', 'Item description'),
      project,
      field('category', 'Category', 'select', ['Service', 'Equipment', 'Travel', 'Other']),
      date('Recorded date'),
      field('amount', 'Cost (' + currencyCode + ')', 'money'),
      status('Planned', 'Allocated', 'Incurred'),
      notes,
    ],
    columns: ['name', 'projectId', 'category', 'date', 'amount', 'status'],
  },
  billing: {
    name: 'Billing workbench',
    icon: 'receipt',
    record: 'billing item',
    action: 'New billing draft',
    description:
      'Prepare billing items from approved billable effort and review them before invoicing.',
    fields: [
      field('name', 'Billing description'),
      project,
      field('timeId', 'Approved billable entry', 'time'),
      field('rate', 'Hourly rate (' + currencyCode + ')', 'money'),
      date('Billing date'),
      status('Draft', 'Ready to invoice', 'Invoiced'),
      notes,
    ],
    columns: ['name', 'projectId', 'date', 'hours', 'rate', 'amount', 'status'],
  },
  close: {
    name: 'Margin & close',
    icon: 'chart',
    record: 'closure',
    action: 'Review closure',
    description: 'Review billed revenue and incurred costs, then record sign-off and handover.',
    fields: [
      field('name', 'Closure title'),
      project,
      field('owner', 'Approved by'),
      date('Sign-off date'),
      status('In review', 'Closed'),
      field('notes', 'Acceptance and handover notes', 'textarea'),
    ],
    columns: ['name', 'projectId', 'owner', 'date', 'margin', 'status'],
  },
};

export const labels = {
  projectId: 'Project',
  name: 'Name',
  owner: 'Owner',
  date: 'Date',
  amount: 'Amount (' + currencyCode + ')',
  hours: 'Hours',
  planned: 'Allocated hours / week',
  capacity: 'Available hours / week',
  rate: 'Rate (' + currencyCode + ')',
  margin: 'Margin (' + currencyCode + ')',
};
export const currency = (value) => currencyFormatter.format(value);
export const prettyDate = (value) =>
  value
    ? new Intl.DateTimeFormat('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(value + 'T00:00:00Z'))
    : '—';
export function financials(data, projectId) {
  const revenue = data.billing
    .filter((row) => row.projectId === projectId && row.status === 'Invoiced')
    .reduce((sum, row) => sum + row.amount, 0);
  const cost = data.costs
    .filter((row) => row.projectId === projectId && row.status === 'Incurred')
    .reduce((sum, row) => sum + row.amount, 0);
  return { revenue, cost, margin: revenue - cost };
}
