Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;using System.Drawing;using System.Drawing.Imaging;using System.Collections.Generic;
public class RecoverSeedling {public static void Extract(string input,string output){using(var source=new Bitmap(input)){int w=221,h=342;var pixels=new Color[w*h];bool[] foreground=new bool[w*h],keep=new bool[w*h];for(int y=0;y<h;y++)for(int x=0;x<w;x++){var p=source.GetPixel(630+x,344+y);pixels[y*w+x]=p;foreground[y*w+x]=Math.Min(p.R,Math.Min(p.G,p.B))<248;}int seed=204*w+120;var q=new Queue<int>();q.Enqueue(seed);keep[seed]=true;while(q.Count>0){int p=q.Dequeue(),x=p%w,y=p/w;for(int yy=Math.Max(0,y-1);yy<=Math.Min(h-1,y+1);yy++)for(int xx=Math.Max(0,x-1);xx<=Math.Min(w-1,x+1);xx++){int k=yy*w+xx;if(foreground[k]&&!keep[k]){keep[k]=true;q.Enqueue(k);}}}using(var outputImage=new Bitmap(w,h,PixelFormat.Format32bppArgb)){for(int y=0;y<h;y++)for(int x=0;x<w;x++)outputImage.SetPixel(x,y,keep[y*w+x]?pixels[y*w+x]:Color.Transparent);outputImage.Save(output,ImageFormat.Png);}}}}
"@
$root=Split-Path $PSScriptRoot -Parent
[RecoverSeedling]::Extract((Join-Path $root 'assets/3d-source/water-spinach-assets.jpg'),(Join-Path $root 'assets/plants/water-spinach/seedling-full.png'))

