import { SignUp } from "@clerk/nextjs"

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF9F6] dark:bg-transparent p-4 font-sans">
      {/* Nhúng font chữ tròn trịa cho giao diện đăng ký mượt mà */}
      <SignUp />
    </div>
  )
}