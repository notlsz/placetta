# The same regional airline flies for several brands. Same crews, same planes, same airports: does the cause it files change with the logo?
import polars as pl, zipfile, glob, io
L=[]
for z in sorted(glob.glob('m_*.zip')):
    q=zipfile.ZipFile(z); n=[x for x in q.namelist() if x.endswith('.csv')][0]; d=pl.read_csv(q.read(n),infer_schema=False,truncate_ragged_lines=True); d=d.rename({c:c.strip() for c in d.columns}); op='Operating_Airline' if 'Operating_Airline' in d.columns else 'IATA_Code_Operating_Airline'
    L.append(d.filter(pl.col('Cancelled').cast(pl.Float64,strict=False)==1).select(day='FlightDate',al='Marketing_Airline_Network',op=op,o='Origin',t='Dest',code='CancellationCode'))
g=pl.concat(L); g.write_parquet('gone_op.parquet'); print(len(g))
s=g.filter(pl.col('op').is_in(['OO','YX','9E','MQ','OH','YV','G7','ZW','C5','PT','QX'])).group_by('op','al').agg(n=pl.len(),own=(pl.col('code')=='A').mean()*100,wx=(pl.col('code')=='B').mean()*100,nas=(pl.col('code')=='C').mean()*100).sort('op','n',descending=[False,True]); pl.Config.set_tbl_rows(60); print(s.filter(pl.col('n')>100).with_columns(pl.col(pl.Float64).round(1)))
for op,a,b in (('OO','DL','UA'),('OO','DL','AA'),('YX','DL','AA'),('YX','DL','UA'),('OO','UA','AA')):
    c=g.filter(pl.col('op')==op).group_by('al','o','day').agg(n=pl.len(),own=(pl.col('code')=='A').sum()); j=c.filter(pl.col('al')==a).join(c.filter(pl.col('al')==b),on=['o','day'],suffix='_b'); print(op,a,b,'same airport same day',len(j),'flights',j['n'].sum(),j['n_b'].sum(),'own',round(j['own'].sum()/j['n'].sum()*100,1),round(j['own_b'].sum()/j['n_b'].sum()*100,1))
