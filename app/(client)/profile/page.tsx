"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/shared/components/atoms/button";
import { Input } from "@/shared/components/atoms/input";
import { Breadcrumb } from "@/shared/components/atoms/breadcrumb";
import Link from "next/link";
import { User, Mail, Edit3, Save, X, Loader2, Package, ArrowRight } from "lucide-react";

interface UserProfile {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
}

export default function ProfilePage() {
  const { user, loading: authLoading, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
      });
    }
  }, [user]);

  const handleSave = async () => {
    setError("");
    setMessage("");
    setSaving(true);
    try {
      await updateProfile(form);
      setMessage("Cập nhật thành công!");
      setEditing(false);
    } catch (err: any) {
      setError(err.message || "Cập nhật thất bại");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-20 flex flex-col items-center gap-4 animate-fade-in">
        <Loader2 className="w-10 h-10 text-green-600 animate-spin" />
        <p className="text-neutral-500">Đang tải...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center animate-scale-in">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-neutral-100 mb-6">
          <User className="w-10 h-10 text-neutral-300" />
        </div>
        <p className="text-xl font-semibold text-neutral-700 mb-2">Vui lòng đăng nhập</p>
        <p className="text-neutral-500 mb-6">Đăng nhập để xem và chỉnh sửa hồ sơ cá nhân.</p>
        <Link href="/login">
          <Button size="lg">Đăng nhập</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 sm:py-10 max-w-lg animate-fade-in-up">
      <Breadcrumb items={[{ label: "Hồ sơ cá nhân" }]} />

      <h1 className="text-2xl sm:text-3xl font-extrabold mb-6 flex items-center gap-2">
        <User className="w-7 h-7 text-green-600" />
        Hồ sơ cá nhân
      </h1>

      {message && (
        <div className="bg-green-50 border border-green-200 p-4 rounded-2xl mb-4 text-green-700 text-sm animate-fade-in-down flex items-center gap-3">
          <span className="text-lg shrink-0">✅</span>
          {message}
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-2xl mb-4 text-red-700 text-sm animate-fade-in-down flex items-center gap-3">
          <span className="text-lg shrink-0">⚠️</span>
          {error}
        </div>
      )}

      <div className="bg-white border border-neutral-100 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5 animate-scale-in">
        {/* Username (read-only) */}
        <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
          <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center text-green-700 text-lg font-bold shrink-0">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm text-neutral-400">Tên đăng nhập</p>
            <p className="font-bold text-neutral-800">{user.username}</p>
          </div>
        </div>

        {!editing ? (
          <>
            {[
              { label: "Email", value: user.email || "—", icon: Mail },
              { label: "Họ", value: user.last_name || "—", icon: User },
              { label: "Tên", value: user.first_name || "—", icon: User },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3 py-2">
                <Icon className="w-4 h-4 text-neutral-400 shrink-0" />
                <div>
                  <p className="text-xs text-neutral-400">{label}</p>
                  <p className="font-medium text-neutral-700">{value}</p>
                </div>
              </div>
            ))}

            <Button onClick={() => setEditing(true)} className="gap-2 w-full sm:w-auto">
              <Edit3 className="w-4 h-4" />
              Chỉnh sửa
            </Button>
          </>
        ) : (
          <div className="space-y-4 animate-fade-in">
            <div>
              <label className="block text-sm font-semibold text-neutral-700 mb-1.5 flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-green-600" />
                Email
              </label>
              <Input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-neutral-700 mb-1.5 flex items-center gap-1.5">
                <User className="w-4 h-4 text-green-600" />
                Họ
              </label>
              <Input
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-neutral-700 mb-1.5 flex items-center gap-1.5">
                <User className="w-4 h-4 text-green-600" />
                Tên
              </label>
              <Input
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              />
            </div>
            <div className="flex gap-3">
              <Button onClick={handleSave} disabled={saving} className="gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? "Đang lưu..." : "Lưu"}
              </Button>
              <Button variant="outline" onClick={() => setEditing(false)} className="gap-2">
                <X className="w-4 h-4" />
                Hủy
              </Button>
            </div>
          </div>
        )}

        <hr />

        {/* Links */}
        <Link href="/orders" className="flex items-center justify-between p-3 rounded-xl bg-neutral-50 hover:bg-green-50 transition-colors duration-200 group">
          <div className="flex items-center gap-3">
            <Package className="w-5 h-5 text-green-600" />
            <span className="font-medium text-neutral-700 group-hover:text-green-700 transition-colors">Lịch sử đơn hàng</span>
          </div>
          <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-green-600 group-hover:translate-x-0.5 transition-all" />
        </Link>
      </div>
    </div>
  );
}
