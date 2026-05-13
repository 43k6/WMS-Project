import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Users,
  UserPlus,
  Search,
  Edit2,
  Trash2,
  MoreVertical,
  Eye,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { UserSlimDto } from "@/core/types/Users";
import { userActions } from "@/core/Services/userService";
import { UserDialog } from "./UserDialog";
import LogoLoader from "@/components/LogoLoader";
import { UserDetailsDialog } from "./UserDetailsDialog";

const UsersPage: React.FC = () => {
  const { t } = useTranslation();
  const [users, setUsers] = useState<UserSlimDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserSlimDto | null>(null);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await userActions.getAll();
      if (response.success && response.data) setUsers(response.data);
    } catch (error) {
      toast.error(t("errors.fetchFailed"));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id: number) => {
    if (window.confirm(t("users.messages.deleteConfirm"))) {
      const response = await userActions.delete(id);
      if (response.success) {
        setUsers(users.filter((u) => u.userID !== id));
        toast.success(t("users.messages.deleteSuccess"));
      }
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.role?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 px-1">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20 shadow-inner text-primary">
            <Users className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight">
              {t("users.title")}
            </h1>
            <p className="text-muted-foreground text-sm font-medium">
              {t("users.manageDescription")}
            </p>
          </div>
        </div>
        <Button
          onClick={() => {
            setSelectedUser(null);
            setIsDialogOpen(true);
          }}
          className="rounded-xl h-11 px-6 shadow-lg shadow-primary/20 gap-2"
        >
          <UserPlus className="h-4 w-4" /> {t("users.addUser")}
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-card/40 backdrop-blur-md p-3 rounded-2xl border border-border/40 shadow-sm flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
          <Input
            className="ps-10 bg-background/40 border-none rounded-xl"
            placeholder={t("users.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="hidden md:block px-4 border-s border-border/40">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
            {users.length} {t("common.total")}
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-[2rem] border border-border/40 bg-card/30 backdrop-blur-xl shadow-2xl overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent border-b border-border/40">
              <TableHead className="py-5 ps-8 text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/50">
                {t("users.table.username")}
              </TableHead>
              <TableHead className="text-center text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/50">
                {t("users.table.role")}
              </TableHead>
              <TableHead className="text-center text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/50">
                {t("users.table.status")}
              </TableHead>
              <TableHead className="text-end pe-8 text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/50">
                {t("common.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="h-64">
                  <LogoLoader />
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow
                  key={user.userID}
                  className="group border-b border-border/40 last:border-0 hover:bg-primary/[0.02] transition-colors"
                >
                  <TableCell className="ps-8 py-5">
                    <div className="flex flex-col">
                      <span className="font-bold text-[15px] group-hover:text-primary transition-colors">
                        {user.username}
                      </span>
                      <span className="text-[10px] font-mono text-muted-foreground">
                        ID: {user.userID}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge
                      variant="secondary"
                      className="rounded-lg px-3 py-1 text-[10px] font-bold uppercase tracking-wider bg-background/50 border-border/50"
                    >
                      {t(`users.roles.${user.role.toLowerCase()}`)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <div
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black border ${
                        user.isActive
                          ? "text-emerald-500 bg-emerald-500/10 border-emerald-500/20"
                          : "text-muted-foreground bg-muted/50 border-border"
                      }`}
                    >
                      {user.isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      )}
                      {user.isActive
                        ? t("common.active")
                        : t("common.inactive")}
                    </div>
                  </TableCell>
                  <TableCell className="pe-8 text-end">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="rounded-full h-9 w-9 hover:bg-muted/80"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="w-48 p-1.5 rounded-xl backdrop-blur-xl bg-popover/90 border-border/40 shadow-2xl"
                      >
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedUser(user);
                            setIsDetailsOpen(true);
                          }}
                          className="gap-3 py-2.5 rounded-lg cursor-pointer"
                        >
                          <Eye className="h-4 w-4 text-emerald-500" />{" "}
                          <span className="font-semibold text-sm">
                            {t("common.view")}
                          </span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedUser(user);
                            setIsDialogOpen(true);
                          }}
                          className="gap-3 py-2.5 rounded-lg cursor-pointer"
                        >
                          <Edit2 className="h-4 w-4 text-blue-500" />{" "}
                          <span className="font-semibold text-sm">
                            {t("common.edit")}
                          </span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-border/40" />
                        <DropdownMenuItem
                          onClick={() => handleDelete(user.userID)}
                          className="gap-3 py-2.5 rounded-lg cursor-pointer text-destructive focus:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />{" "}
                          <span className="font-semibold text-sm">
                            {t("common.delete")}
                          </span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Dialogs */}
      <UserDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        userToEdit={selectedUser}
        onSuccess={fetchUsers}
      />
      <UserDetailsDialog
        user={selectedUser}
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
      />
    </div>
  );
};

export default UsersPage;
