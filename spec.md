# Tài liệu đặc tả (Spec): Dự án GreenShop (GIS-OSS)

Tài liệu này xác định các đặc tả kỹ thuật, cấu trúc thư mục, quy ước viết mã và các tiêu chí hoàn thành cho việc đồng bộ hóa và hoàn thiện backend Django REST Framework + PostGIS và frontend Next.js 16.

## 1. Objective (Mục tiêu)
Hoàn thiện toàn bộ các tính năng còn thiếu hoặc bị lỗi trên cả Backend (BE) và Frontend (FE), dọn dẹp các tệp tin và mã nguồn thừa (legacy template rendering), và đảm bảo hệ thống chạy mượt mà, đồng bộ:
- **Backend**: Sửa lỗi đăng ký người dùng (register), cập nhật thông tin cá nhân (profile update), tổng hợp doanh thu chính xác trên dashboard admin, tối ưu hóa serializer chi nhánh (BranchSerializer) hỗ trợ tọa độ `lat` và `lng`, phân quyền admin bảo mật.
- **Frontend**: Hoàn thiện luồng đăng ký/đăng nhập/cập nhật profile, bộ lọc tìm kiếm sản phẩm nâng cao (theo danh mục, chi nhánh, độ pH), trang chi tiết sản phẩm, giỏ hàng & thanh toán (checkout), giao diện bản đồ GIS trực quan (vị trí chi nhánh, kiểm tra độ phù hợp của đất đai), và toàn bộ các tính năng CRUD của Admin (Sản phẩm, Danh mục, Chi nhánh, Tồn kho).
- **Dọn dẹp**: Xóa thư mục `store/` cũ ở BE, xóa thư mục templates/view `OSS/view/` cũ, loại bỏ các file cấu hình và helper không sử dụng.

## 2. Tech Stack (Công nghệ sử dụng)
- **Frontend**: Next.js 16 (App Router), React 19, Tailwind CSS, Lucide React, Axios / Fetch API, Leaflet & React-Leaflet cho bản đồ GIS, Sonner cho thông báo toast.
- **Backend**: Python 3.12, Django 6, Django REST Framework, DRF SimpleJWT, PostGIS (PostgreSQL), GDAL/GEOS libraries.

## 3. Commands (Các câu lệnh chạy hệ thống)
### Backend (Django)
- Chạy môi trường ảo: `.venv\Scripts\activate` (Windows)
- Tạo migration: `python manage.py makemigrations`
- Áp dụng migration: `python manage.py migrate`
- Chạy seed data: `python seed_data.py`
- Chạy server phát triển: `python manage.py runserver`

### Frontend (Next.js)
- Cài đặt dependencies: `npm install`
- Chạy server phát triển: `npm run dev`
- Build production: `npm run build`
- Khởi chạy production: `npm run start`

## 4. Project Structure (Cấu trúc dự án sau khi dọn dẹp)
### Backend (`BackEnd/OSS/`)
```
OSS/
├── OSS/
│   ├── controller/         # Chứa toàn bộ API controllers (Auth, Products, GIS, Admin CRUD)
│   ├── models/             # Định nghĩa database models (Plant, StoreBranch, Order, User, v.v.)
│   ├── migrations/         # Database migrations
│   ├── serializers.py      # Serializers cho DRF
│   ├── settings.py         # Cấu hình Django & JWT
│   ├── urls.py             # Định nghĩa endpoints API v1 và admin API
│   └── utils.py            # Tiện ích chung
├── media/                  # Thư mục lưu trữ hình ảnh tải lên (plants/, branch_images/)
├── manage.py
├── requirements.txt
└── .env
```

### Frontend (`FrontEnd/gis-oss/`)
```
app/
├── (admin)/
│   ├── admin/
│   │   ├── dashboard/      # Thống kê hệ thống
│   │   ├── orders/         # Quản lý đơn hàng
│   │   ├── products/       # Quản lý sản phẩm (CRUD)
│   │   ├── categories/     # Quản lý danh mục (CRUD)
│   │   ├── branches/       # Quản lý chi nhánh (CRUD + Map coordinate picker)
│   │   ├── stocks/         # Quản lý tồn kho (CRUD)
│   │   └── users/          # Quản lý người dùng
│   └── layout.tsx
├── (auth)/
│   ├── login/
│   ├── register/
│   └── layout.tsx
├── (client)/
│   ├── products/           # Danh sách sản phẩm (Filter category, branch, pH)
│   ├── products/[id]/      # Chi tiết sản phẩm
│   ├── cart/               # Giỏ hàng
│   ├── checkout/           # Thanh toán với vị trí bản đồ
│   ├── orders/             # Lịch sử đơn hàng của khách hàng
│   ├── profile/            # Trang cá nhân
│   ├── gis/
│   │   ├── stores/         # Bản đồ các chi nhánh
│   │   └── suitability/    # Bản đồ kiểm tra độ phù hợp của đất
│   └── layout.tsx
contexts/
├── AuthContext.tsx
└── CartContext.tsx
shared/
└── lib/
    └── api.ts              # Fetch API client với auto-refresh JWT token
```

## 5. Code Style (Phong cách lập trình)
### Frontend (React & TypeScript)
- Sử dụng Functional Components với React Hooks.
- Sử dụng các component UI của Tailwind thiết kế hiện đại, cao cấp (glassmorphism, micro-animations, loading skeletons).
- Định nghĩa kiểu dữ liệu (TypeScript Interfaces) rõ ràng cho tất cả các đối tượng API.
Ví dụ:
```typescript
export interface Branch {
  id: number;
  name: string;
  address: string;
  phone: string;
  delivery_radius: number;
  lat: number | null;
  lng: number | null;
  is_active: boolean;
}
```

### Backend (Python & Django REST Framework)
- Khai báo kiểu dữ liệu trả về nhất quán `{ status: "success" | "error", message?: string, data?: any, errors?: any }`.
- Sử dụng `transaction.atomic` khi cập nhật kho hoặc tạo đơn hàng để bảo toàn tính nhất quán của dữ liệu.
Ví dụ serializer với GeoDjango PointField:
```python
class BranchSerializer(serializers.ModelSerializer):
    lat = serializers.FloatField(required=False, allow_null=True)
    lng = serializers.FloatField(required=False, allow_null=True)

    class Meta:
        model = StoreBranch
        fields = ['id', 'name', 'address', 'phone', 'delivery_radius', 'image', 'opening_hours', 'is_active', 'lat', 'lng']

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        if instance.location:
            ret['lat'] = instance.location.y
            ret['lng'] = instance.location.x
        else:
            ret['lat'] = None
            ret['lng'] = None
        return ret
```

## 6. Testing & Verification Strategy
- **Kiểm thử API**: Sử dụng cURL hoặc gọi trực tiếp từ client để xác minh mã lỗi HTTP (200, 201, 400, 403, 401, 404).
- **Kiểm thử Luồng**: Đi qua toàn bộ quy trình: Đăng ký -> Đăng nhập -> Xem sản phẩm -> Lọc theo pH/Chi nhánh -> Thêm vào giỏ hàng -> Chọn địa điểm trên bản đồ thanh toán -> Xem lịch sử đơn hàng -> Admin cập nhật trạng thái đơn hàng và kiểm tra xem kho hàng có được hoàn lại khi hủy đơn hay không.
- **Kiểm thử Build**: Chạy `npm run build` trên Frontend để đảm bảo không lỗi kiểu TypeScript và cấu trúc App Router.

## 7. Boundaries (Phạm vi & Giới hạn)
- **Luôn thực hiện**: Dọn dẹp các file rác trước khi tiến hành code các chức năng chính. Bảo toàn các chức năng GIS hiện có (`check_suitability_api`).
- **Hỏi trước**: Thay đổi cấu trúc bảng cơ sở dữ liệu lớn.
- **Không bao giờ làm**: Xóa các bản ghi dữ liệu mẫu (seed data) hữu ích mà không có phương án khôi phục.

## 8. Success Criteria (Tiêu chí thành công)
1. **Dọn dẹp**: Xóa sạch `store/` app, `OSS/view/` templates, root `admin.py`, backend `package.json`, `package-lock.json`, `tailwind.config.js`, và các views/helpers không dùng.
2. **BE hoạt động hoàn hảo**:
   - Đăng ký (`/auth/register/`) hoạt động bình thường qua API và tự động trả về JWT token.
   - Cập nhật thông tin profile (`/auth/profile/`) bằng phương thức PUT/PATCH hoạt động tốt.
   - Endpoint công khai danh mục (`/api/v1/categories/`) cho phép người dùng không cần đăng nhập truy xuất.
   - Admin Dashboard API trả về tổng doanh thu chính xác từ các đơn hàng `COMPLETED`.
   - BranchSerializer hỗ trợ `lat` và `lng` hai chiều một cách tự nhiên.
3. **FE hoàn hảo & đồng bộ**:
   - Giao diện đăng ký, đăng nhập và trang cá nhân hoạt động mượt mà.
   - Trang cửa hàng lọc được theo Cửa hàng, Danh mục, độ pH.
   - Admin sidebar hiển thị đầy đủ Dashboard, Sản phẩm, Danh mục, Chi nhánh, Tồn kho, Đơn hàng, Người dùng.
   - Tất cả các trang admin hỗ trợ đầy đủ thêm, sửa, xóa với thiết kế cao cấp, có tích hợp bản đồ Leaflet để chọn tọa độ chi nhánh.
   - Trang Suitability GIS cho phép chọn cây, nhấp vào bản đồ và nhận kết quả phân tích độ phù hợp đất đai thời gian thực.
