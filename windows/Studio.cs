using System;
using System.IO;
using System.Drawing;
using System.Diagnostics;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using System.Reflection;
[assembly: AssemblyTitle("CutBloom Studio")]
[assembly: AssemblyProduct("CutBloom Studio")]
[assembly: AssemblyVersion("1.0.0.0")]
class Studio:Form {
 const string url="http://127.0.0.1:47316";
 static string root=AppDomain.CurrentDomain.BaseDirectory, data=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"CutBloomStudio");
 WebView2 web=new WebView2();
 bool verify;
 [STAThread] static void Main(string[] args){
 Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false);
 Application.Run(new Studio(Array.IndexOf(args,"--verify")>=0));
 }
 static int Run(string args){
 var info=new ProcessStartInfo(Path.Combine(root,@"runtime\node.exe"),args);
 info.WorkingDirectory=Path.Combine(root,"runtime");info.UseShellExecute=false;info.CreateNoWindow=true;
 using(var p=Process.Start(info)){return p.WaitForExit(35000)?p.ExitCode:-1;}
 }
 Studio(bool test){
 verify=test;Text="CutBloom Studio"; Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
 Width=1360; Height=900;MinimumSize=new Size(880,600);StartPosition=FormStartPosition.CenterScreen;
 if(test){ShowInTaskbar=false;Opacity=0;}
 else WindowState=FormWindowState.Maximized;
 var menu=new MenuStrip();
 menu.Items.Add("Picture inbox",null,(s,e)=>Process.Start(Path.Combine(data,"Inbox")));
 menu.Items.Add("Set up Claude Desktop",null,async (s,e)=>{
 if(MessageBox.Show("Connect Claude Desktop to this canvas? Claude will be able to view and change designs and import pictures from your inbox. This replaces the CutBloom entry and backs up your Claude settings.","Connect Claude",MessageBoxButtons.OKCancel)!=DialogResult.OK)return;
 int rc=await Task.Run(()=>Run("claude.cjs"));
 MessageBox.Show(rc==0?"Quit and reopen Claude Desktop to load CutBloom.":"Could not update Claude Desktop. Choose Connect AI for manual setup.","CutBloom Studio");});
 menu.Items.Add("Quick guide",null,(s,e)=>MessageBox.Show("Drop a picture onto the mat, then select Trace image. Adjust the threshold and apply. Use Export to save a cut SVG for your cutter software.\n\nUse File to save and reopen editable projects. Changes also save automatically on this PC.\n\nUse Connect AI for chat instructions or MCP settings.","CutBloom Studio"));
 web.Dock=DockStyle.Fill;Controls.Add(web);Controls.Add(menu);
 Shown+=Start;
 }
 async void Start(object sender,EventArgs e){
 try{
 Directory.CreateDirectory(data);
 if(await Task.Run(()=>Run("server.mjs --start"))!=0)throw new Exception("Could not start the editor. Check that port 47316 is available.");
 var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(data,"WebView"));
 await web.EnsureCoreWebView2Async(env);
 var core=web.CoreWebView2;
 core.Settings.AreDevToolsEnabled=false;
 core.NavigationStarting+=(s,a)=>{if(!a.Uri.StartsWith(url+"/"))a.Cancel=true;};
 core.NewWindowRequested+=(s,a)=>a.Handled=true;
 core.DownloadStarting+=(s,a)=>{
 if(verify){a.Cancel=true;return;}
 using(var dialog=new SaveFileDialog()){
 dialog.FileName=Path.GetFileName(a.ResultFilePath);dialog.Filter="Design file (*"+Path.GetExtension(dialog.FileName)+")|*"+Path.GetExtension(dialog.FileName);
 if(dialog.ShowDialog(this)!=DialogResult.OK){a.Cancel=true;return;}
 a.ResultFilePath=dialog.FileName;a.Handled=true;
 var op=a.DownloadOperation;
 op.StateChanged+=(o,b)=>{if(op.State==CoreWebView2DownloadState.Interrupted)MessageBox.Show("Could not save the file. Please choose a writable folder.");};
 }};
 core.Navigate(url+"/");
 if(verify){
 for(int i=0;i<100;i++){
 await Task.Delay(150);
 var status=await core.ExecuteScriptAsync("Boolean(document.querySelector('#design svg') && document.querySelector('#exportBtn').onclick && document.querySelector('#ai').onclick)");
 if(status=="true"){File.WriteAllText(Path.Combine(data,"verification.txt"),"Editor ready");Close();return;}
 }
 throw new Exception("Editor did not load");
 }
 }catch(Exception ex){
 if(verify)File.WriteAllText(Path.Combine(data,"verification.txt"),ex.ToString());
 else MessageBox.Show(ex.Message+"\nCutBloom requires Microsoft Edge WebView2 Runtime.","CutBloom Studio");
 Environment.ExitCode=1;Close();
 }
 }
}
