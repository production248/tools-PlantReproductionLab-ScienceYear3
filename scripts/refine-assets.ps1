$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;using System.Drawing;using System.Drawing.Imaging;using System.Collections.Generic;
public class EdgeMatteV2 {
 static bool Flower(string k,double x,double y){if(!k.StartsWith("chilli/"))return false;double[,] pts=k.Contains("flowering")?new double[,]{{.485,.15},{.756,.19},{.82,.285}}:new double[,]{{.10,.205},{.292,.125},{.461,.155},{.63,.077},{.72,.228},{.873,.2}};for(int i=0;i<pts.GetLength(0);i++){double dx=x-pts[i,0],dy=y-pts[i,1];if(dx*dx+dy*dy<.0011)return true;}return false;}
 static int Recover(double x,int foreground){return Byte(Math.Max(foreground-16,Math.Min(foreground+16,x)));} static int Byte(double x){return (int)Math.Max(0,Math.Min(255,Math.Round(x)));}
 public static int Refine(string key,string source,string output,double anchor){
 using(var src=new Bitmap(source)){int w=src.Width,h=src.Height,n=w*h,changed=0;Color[] c=new Color[n];int[] dist=new int[n];bool[] removed=new bool[n],seen=new bool[n];var queue=new Queue<int>();int[] dx={-1,1,0,0},dy={0,0,-1,1};bool glass=key.Contains("beaker"),seed=key.EndsWith("/seed")||key.EndsWith("/seeds")||key=="chilli/germinated";
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){int j=y*w+x;c[j]=src.GetPixel(x,y);dist[j]=c[j].A<12?0:10000;if(dist[j]==0)queue.Enqueue(j);}
 // Large enclosed neutral-white holes are background, except protected flowers,
 // seeds, glass and the root zone. No global white-colour deletion is performed.
 if(!glass&&!seed&&!key.StartsWith("tools/"))for(int i=0;i<n;i++){if(seen[i]||c[i].A<12||Math.Min(c[i].R,Math.Min(c[i].G,c[i].B))<230||i/w>h*(anchor-.03)||Flower(key,(i%w)/(double)w,(i/w)/(double)h))continue;
 var q=new Queue<int>();var comp=new List<int>();q.Enqueue(i);seen[i]=true;while(q.Count>0){int j=q.Dequeue();comp.Add(j);int x=j%w,y=j/w;for(int d=0;d<4;d++){int xx=x+dx[d],yy=y+dy[d];if(xx<0||yy<0||xx>=w||yy>=h)continue;int k=yy*w+xx;if(!seen[k]&&c[k].A>=12&&Math.Min(c[k].R,Math.Min(c[k].G,c[k].B))>=230&&yy<=h*(anchor-.03)&&!Flower(key,xx/(double)w,yy/(double)h)){seen[k]=true;q.Enqueue(k);}}}if(comp.Count>80)foreach(int j in comp){removed[j]=true;dist[j]=0;queue.Enqueue(j);}}
 while(queue.Count>0){int j=queue.Dequeue(),x=j%w,y=j/w;for(int d=0;d<4;d++){int xx=x+dx[d],yy=y+dy[d];if(xx<0||yy<0||xx>=w||yy>=h)continue;int k=yy*w+xx;if(dist[k]>dist[j]+1){dist[k]=dist[j]+1;queue.Enqueue(k);}}}
 using(var dst=new Bitmap(w,h,PixelFormat.Format32bppArgb)){for(int y=0;y<h;y++)for(int x=0;x<w;x++){int i=y*w+x;Color pix=c[i];if(removed[i]||pix.A==0||(key=="water-spinach/seedling"&&x<12&&y>190)||(key=="potato/mature"&&x<33&&y>110&&y<195)){dst.SetPixel(x,y,Color.Transparent);continue;}
 bool protectedFlower=Flower(key,x/(double)w,y/(double)h),root=y>h*(anchor-.03);bool pale=key=="chilli/seed"||key=="chilli/seeds"||key=="chilli/germinated";bool nearEdge=dist[i]<=(pale?1:4);
 if(nearEdge&&!protectedFlower&&(!glass||pix.A>235)){
  double best=1e9,aa=1;Color fg=pix;bool found=false;
  for(int yy=Math.Max(0,y-8);yy<=Math.Min(h-1,y+8);yy++)for(int xx=Math.Max(0,x-8);xx<=Math.Min(w-1,x+8);xx++){
   int j=yy*w+xx,dd=(xx-x)*(xx-x)+(yy-y)*(yy-y);Color f=c[j];if(dd>64||dd==0||f.A<245||dist[j]<Math.Max(2,dist[i]+1))continue;
   double fm=(f.R+f.G+f.B)/3.0,pm=(pix.R+pix.G+pix.B)/3.0;if(pm-fm<15||fm>235)continue;
   if((root&&(Math.Max(f.R,Math.Max(f.G,f.B))-Math.Min(f.R,Math.Min(f.G,f.B))>85||fm<135))||(seed&&Math.Max(f.R,Math.Max(f.G,f.B))-Math.Min(f.R,Math.Min(f.G,f.B))>90))continue;
   double rr=255-f.R,gg=255-f.G,bb=255-f.B,den=rr*rr+gg*gg+bb*bb;if(den<2000)continue;
   double a=Math.Max(.04,Math.Min(1,((255-pix.R)*rr+(255-pix.G)*gg+(255-pix.B)*bb)/den));
   double err=Math.Abs(255-a*rr-pix.R)+Math.Abs(255-a*gg-pix.G)+Math.Abs(255-a*bb-pix.B);if(err>28||a>.97)continue;
   double score=err+dd*.9;if(score<best){best=score;aa=a;fg=f;found=true;}
  }
  if(found){int alpha=Byte(pix.A*aa);pix=Color.FromArgb(alpha,Recover((pix.R-255*(1-aa))/aa,fg.R),Recover((pix.G-255*(1-aa))/aa,fg.G),Recover((pix.B-255*(1-aa))/aa,fg.B));changed++;}
 }
 if(key=="tools/soil"&&dist[i]<=2&&pix.A>0){Color inner=pix;int best=999;for(int yy=Math.Max(0,y-4);yy<=Math.Min(h-1,y+4);yy++)for(int xx=Math.Max(0,x-4);xx<=Math.Min(w-1,x+4);xx++){int j=yy*w+xx,d=(xx-x)*(xx-x)+(yy-y)*(yy-y);if(dist[j]>=3&&c[j].A>245&&d<best){best=d;inner=c[j];}}if(best<999)pix=Color.FromArgb(Byte(pix.A*(dist[i]==1?.6:.9)),inner.R,inner.G,inner.B);} dst.SetPixel(x,y,pix);
 }dst.Save(output,ImageFormat.Png);}return changed;}
 }
}
"@
$root=Split-Path $PSScriptRoot -Parent
$text=Get-Content (Join-Path $root 'js/assets.js') -Raw -Encoding UTF8
$json=$text.Substring($text.IndexOf('L.assets=')+9);$json=$json.Substring(0,$json.IndexOf(';'))
$registry=$json|ConvertFrom-Json
foreach($entry in $registry.PSObject.Properties){
 $a=$entry.Value;$source=if($a.originalSrc){$a.originalSrc}else{$a.src}
 $dest='assets/refined/'+$source.Substring('assets/'.Length)
 $out=Join-Path $root $dest
 New-Item -ItemType Directory -Force (Split-Path $out -Parent)|Out-Null
 $n=[EdgeMatteV2]::Refine($entry.Name,(Join-Path $root $source),$out,[double]$a.anchor)
 Write-Output ($entry.Name+': '+$n+' edge pixels refined')
}



# Separate only the supplied fern prothallus's green surface and neutral rhizoids.
$source=Join-Path $root 'assets/refined/plants/fern/prothallus.png'
$im=New-Object System.Drawing.Bitmap $source
$leaf=New-Object System.Drawing.Bitmap $im.Width,$im.Height
$rhizoids=New-Object System.Drawing.Bitmap $im.Width,$im.Height
for($y=0;$y-lt $im.Height;$y++){for($x=0;$x-lt $im.Width;$x++){$p=$im.GetPixel($x,$y);$green=($p.G-gt $p.R+3);if($green){$leaf.SetPixel($x,$y,$p)}elseif($y-gt 78){$rhizoids.SetPixel($x,$y,$p)}}}
$leaf.Save((Join-Path $root 'assets/refined/plants/fern/prothallus-surface.png'),[System.Drawing.Imaging.ImageFormat]::Png);$rhizoids.Save((Join-Path $root 'assets/refined/plants/fern/prothallus-rhizoids.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$im.Dispose();$leaf.Dispose();$rhizoids.Dispose()




