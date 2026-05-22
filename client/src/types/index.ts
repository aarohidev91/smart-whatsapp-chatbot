export interface User {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "MANAGER" | "MEMBER";
  avatar?: string;
  createdAt: string;
  _count?: {
    assignedTasks: number;
    ownedProjects: number;
  };
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: "ACTIVE" | "ARCHIVED" | "COMPLETED";
  color: string;
  ownerId: string;
  owner: Pick<User, "id" | "name" | "email">;
  members: ProjectMember[];
  labels?: Label[];
  _count: { tasks: number; members: number };
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  role: "ADMIN" | "MANAGER" | "MEMBER";
  joinedAt: string;
  user: Pick<User, "id" | "name" | "email" | "avatar">;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  order: number;
  dueDate?: string;
  projectId: string;
  assigneeId?: string;
  reporterId: string;
  assignee?: Pick<User, "id" | "name" | "email" | "avatar">;
  reporter: Pick<User, "id" | "name" | "email">;
  labels: { label: Label }[];
  comments?: Comment[];
  _count: { comments: number };
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE" | "CANCELLED";
export type TaskPriority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export interface Label {
  id: string;
  name: string;
  color: string;
  projectId: string;
}

export interface Comment {
  id: string;
  content: string;
  taskId: string;
  userId: string;
  user: Pick<User, "id" | "name" | "email" | "avatar">;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
  userId: string;
  user: Pick<User, "id" | "name">;
  createdAt: string;
}

export interface Notification {
  id: string;
  message: string;
  type: string;
  read: boolean;
  userId: string;
  linkUrl?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  completionRate: number;
  unreadNotifications: number;
  recentActivity: ActivityLog[];
}

export interface ProjectAnalytics {
  tasksByStatus: { status: string; count: number }[];
  tasksByPriority: { priority: string; count: number }[];
  tasksByAssignee: { assigneeId: string; assigneeName: string; count: number }[];
  recentActivity: ActivityLog[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}
