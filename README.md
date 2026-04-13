# Transformation-Based Multimedia Retrieval Platform

Project nay da duoc chuyen sang `Node.js + React` va duoc dong bo theo vi du Hinh 5.10 trong de bai.

## Cau truc

- `server/`: backend Node.js chua `TransformationLibraryManager`, `CostFunctionServer`, `ObjectConverter` va HTTP API
- `client/`: giao dien React de nhap DSL, cau hinh doi tuong `o1`, `o2` va xem ket qua
- `examples/`: DSL mau cho cac phep bien doi; file `costs.dsl` gio chi con ghi chu ve co che tinh chi phi tu dong
- `docs/`: goi y viet bao cao

## Yeu cau

- Node.js 22+
- Windows PowerShell: dung `npm.cmd`

## Cach chay

1. Cai dependencies o thu muc goc:

```bash
npm.cmd install
```

2. Mo terminal thu nhat, chay backend:

```bash
npm.cmd run dev:server
```

3. Mo terminal thu hai, chay frontend:

```bash
npm.cmd run dev:client
```

4. Mo trinh duyet:

```text
http://localhost:5173
```

## Luong su dung

1. Bam `Nap du lieu mau` de tai doi tuong `o1`, `o2` va DSL cua Hinh 5.10
2. Bam `Tim chuoi toi uu` de he thong tim route co chi phi thap nhat
3. Chuyen sang tab `Cong thuc chi tiet` de xem tung cong thuc tinh gia
4. Neu can, mo `Cau hinh nang cao` de sua DSL phep bien doi va xem ghi chu ve co che tinh chi phi tu dong

## Lenh huu ich

```bash
npm.cmd run test:server
npm.cmd run demo:server
npm.cmd run build:client
```

## Ghi chu ve Hinh 5.10

DSL mau hien tai mo hinh hoa hai chuoi ung vien:

- `TS2`: `nonuniform_scaling -> paint -> nonuniform_scaling`
- `TS1`: `paint -> nonuniform_scaling -> nonuniform_scaling`

Khong con dung bo ham chi phi viet tay. He thong tinh chi phi tu dong tu thay doi thuc te cua object, liet ke tat ca route tim duoc, sau do chon route co tong chi phi thap nhat. Voi du lieu mau hien tai, `ObjectConverter` chon `TS2` vi route nay thay doi it o hon `TS1`.
