export async function filterClusterData(clusterData){
    return clusterData.map(c=>{
        return {'key_claims':c.key_claims,'supporting_claims':c.supporting_claims,'reusable_texts':c.reusable_texts,'components':c.components,'references':c.references,'footnotes':c.footnotes,'glossaries':c.glossaries}
    })
}

