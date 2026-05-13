import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Users,
  UserPlus,
  Search,
  Edit2,
  Trash2,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  MoreVertical,
  Fingerprint,
  CircleDot,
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

const UsersPage: React.FC = () => {
  const { t } = useTranslation();
  const [users, setUsers] = useState<UserSlimDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserSlimDto | null>(null);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await userActions.getAll();
      if (response.success && response.data) {
        setUsers(response.data);
      }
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
    if (window.confirm(t("users.confirmDelete"))) {
      const response = await userActions.delete(id);
      if (response.success) {
        setUsers(users.filter((u) => u.userID !== id));
        toast.success(t("users.deleteSuccess"));
      }
    }
  };

  const filteredUsers = users.filter((user) => {
    return (
      user?.username?.toLowerCase()?.includes(searchQuery.toLowerCase()) ||
      user?.role?.toLowerCase()?.includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            {t("nav.users")}
          </h1>
          <p className="text-muted-foreground">{t("users.manageDescription")}</p>
        </div>
        <Button
          onClick={() => {
            setSelectedUser(null);
            setIsDialogOpen(true);
          }}
          className="gap-2"
        >
          <UserPlus className="h-4 w-4" />
          {t("users.addUser")}
        </Button>
      </div>

      <div className="bg-card p-4 rounded-xl border shadow-sm">
        <div className="relative max-w-sm">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="ps-10"
            placeholder={t("users.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Table Section - Optimized Layout */}
      <div className="border rounded-xl bg-[#0d1117]/80 backdrop-blur-md shadow-2xl overflow-hidden border-white/5">
        <Table>
          <TableHeader className="bg-white/[0.02]">
            <TableRow className="hover:bg-transparent border-white/5">
              <TableHead className="text-start py-5 ps-8 font-bold text-foreground/50 uppercase text-[11px] tracking-[0.1em]">
                {t("users.table.username")}
              </TableHead>
              <TableHead className="text-center py-5 font-bold text-foreground/50 uppercase text-[11px] tracking-[0.1em]">
                {t("users.table.role")}
              </TableHead>
              <TableHead className="text-center py-5 font-bold text-foreground/50 uppercase text-[11px] tracking-[0.1em]">
                {t("users.table.status")}
              </TableHead>
              <TableHead className="text-end py-5 pe-8 font-bold text-foreground/50 uppercase text-[11px] tracking-[0.1em]">
                {t("users.table.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="h-48 text-center">
                  <Loader2 className="h-7 w-7 animate-spin mx-auto text-primary/50" />
                </TableCell>
              </TableRow>
            ) : filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <TableRow
                  key={user.userID}
                  className="hover:bg-white/[0.03] border-white/5 transition-all group"
                >
                  {/* عمود اسم المستخدم - محاذاة لليسار مع تفاصيل المعرف */}
                  <TableCell className="ps-8 py-5">
                    <div className="flex flex-col items-start gap-1">
                      <span className="font-bold text-white text-[15px] group-hover:text-primary transition-colors">
                        {user.username}
                      </span>
                      <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/5">
                        <span className="text-[10px] text-muted-foreground font-mono">
                          ID: {user.personID}
                        </span>
                        <Fingerprint className="h-3 w-3 text-muted-foreground/60" />
                      </div>
                    </div>
                  </TableCell>

                  {/* عمود الصلاحية - تصميم Badge داكن */}
                  <TableCell className="py-5 text-center">
                    <Badge
                      variant="outline"
                      className="bg-[#161b22] text-white/90 border-white/10 px-4 py-1 rounded-lg font-semibold text-[12px] shadow-sm"
                    >
                      {t(`users.roles.${user.role.toLowerCase()}`)}
                    </Badge>
                  </TableCell>

                  {/* عمود الحالة - تصميم Badge نيون */}
                  <TableCell className="py-5 text-center">
                    {user.isActive ? (
                      <Badge className="bg-success/10 text-success border-success/20 px-3 py-1 rounded-full text-[11px] font-bold hover:bg-success/20 transition-colors">
                        <CircleDot className="h-3 w-3 me-1.5 fill-current animate-pulse" />
                        Active
                      </Badge>
                    ) : (
                      <Badge className="bg-destructive/10 text-destructive border-destructive/20 px-3 py-1 rounded-full text-[11px] font-bold">
                        Inactive
                      </Badge>
                    )}
                  </TableCell>

                  {/* عمود الإجراءات */}
                  <TableCell className="pe-8 py-5 text-end">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="hover:bg-white/10 h-9 w-9 rounded-full transition-colors"
                        >
                          <MoreVertical className="h-5 w-5 text-muted-foreground/70" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="w-48 p-1 border-white/10 bg-[#0d1117] shadow-2xl"
                      >
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedUser(user);
                            setIsDialogOpen(true);
                          }}
                          className="gap-3 cursor-pointer py-2.5 rounded-md focus:bg-white/5"
                        >
                          <Edit2 className="h-4 w-4 text-blue-400" />
                          <span className="text-sm font-medium">
                            {t("common.edit")}
                          </span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-white/5" />
                        <DropdownMenuItem className="gap-3 cursor-pointer py-2.5 rounded-md text-destructive focus:text-destructive focus:bg-destructive/10">
                          <Trash2 className="h-4 w-4" />
                          <span className="text-sm font-medium">
                            {t("common.delete")}
                          </span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="h-40 text-center text-muted-foreground font-medium italic"
                >
                  {t("common.noData")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <UserDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        userToEdit={selectedUser}
        onSuccess={fetchUsers}
      />
    </div>
  );
};

export default UsersPage;
