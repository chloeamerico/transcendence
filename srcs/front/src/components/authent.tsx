// import type { ReactNode } from "react";


type SocialButtonProps = {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
};

function AuthButton({ onClick, children, className = "" }: SocialButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-14 w-max-full md:max-w-[50vw] items-center justify-center gap-3 rounded-full border border-gray-200 bg-white px-4  text-[#1f2240] shadow-sm transition hover:border-dark-blue hover:text-dark-blue ${className}`}
    >
      {children}
    </button>
  );
}

export default AuthButton;

//pour l'utiliser :
{/* <AuthButton onClick={handleGoogleLogin}>
  <FcGoogle className="h-5 w-5" />
  <span>Google</span>
</AuthButton> */}
//transition hover:bg-slate-50 : anime quand on survole le bouton, il change de couleur pour indiquer qu'il est interactif.