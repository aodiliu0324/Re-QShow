using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;
class Fullscreen {
  [StructLayout(LayoutKind.Sequential)] struct Rect {public int L,T,R,B;}
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern IntPtr GetShellWindow();
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h,out Rect r);
  [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h,out int pid);
  [DllImport("user32.dll")] static extern int GetClassName(IntPtr h,System.Text.StringBuilder name,int n);
  static bool Full(int parent) {
    IntPtr h=GetForegroundWindow();
    Rect r; int pid;
    GetWindowThreadProcessId(h,out pid);
    if (pid==parent || h==IntPtr.Zero || h==GetShellWindow() || !GetWindowRect(h,out r)) return false;
    var name=new System.Text.StringBuilder(100);
    GetClassName(h,name,100);
    if(name.ToString()=="WorkerW" || name.ToString()=="Progman")return false;
    var b=Screen.FromHandle(h).Bounds;
    return r.L<=b.Left && r.T<=b.Top && r.R>=b.Right && r.B>=b.Bottom;
  }
  static void Main(string[] args) {
    SetProcessDPIAware();
    int id=int.Parse(args[0]);
    using(var owner=Process.GetProcessById(id)){
      int last=-1;
      while(!owner.HasExited){
        int v=Full(id)?1:0;
        if(last!=v){Console.WriteLine(v);last=v;}
        Thread.Sleep(900);
      }
    }
  }
}